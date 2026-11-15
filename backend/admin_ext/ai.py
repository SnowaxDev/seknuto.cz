"""AI asistent v administraci (Claude Sonnet 5.5 + nástroje nad daty).

Zásady:
- Čte jen přes nástroje (data z databáze), nic si nevymýšlí.
- Zapisovat sám NESMÍ. Nástroje propose_* jen vytvoří návrh (kolekce
  ai_proposals); do databáze se zapíše až po potvrzení majitelem
  (POST /admin/ai/proposals/{id}/apply). Mazat ani posílat e-maily neumí.
- Historie konverzace je na serveru a jen se prodlužuje (append-only) –
  API tak může navázat na předchozí přemýšlení modelu a funguje cache.
"""
from __future__ import annotations

import json
import logging
import os
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Callable, Optional

from . import jobs
from .geo import city_stats, map_points
from .insights import compute_insights

logger = logging.getLogger(__name__)

MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5-5")
MAX_TOOL_ROUNDS = 8
MAX_RESULT_CHARS = 12000
WEEKDAYS = ["pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota", "neděle"]

SERVICE_KEYS = [
    "lawn_mowing", "lawn_with_fertilizer", "overgrown", "land_clearing", "tree_shrub_care", "tree_felling",
    "garden_realization", "turf_laying", "garden_work", "debris_hourly", "spring_package",
    "summer_package", "autumn_package", "winter_snow", "vip_annual", "other",
]
STATUSES = ["pending", "confirmed", "completed", "cancelled"]

SYSTEM_PROMPT = """Jsi asistent v administraci SeknuTo.cz – zahradnické služby z Dvora Králové nad Labem \
(sekání trávy, likvidace zarostlých pozemků, stříhání keřů a tújí, kácení, pokládka trávníku, realizace zahrad; \
dojezd do 50 km). Pracuješ pro majitele Dušana. Odpovídej česky, stručně a věcně, jako šikovný kolega, který zná čísla.

Data:
- Čísla, jména a stavy zakázek ber jen z nástrojů. Když něco v datech není, řekni to – nic nedomýšlej.
- Ceny jsou v Kč. „Člověkohodina“ = hodiny na místě × počet lidí. Tržby = cena dokončených zakázek.
- Stavy zakázek: pending = čeká na reakci, confirmed = potvrzeno, completed = hotovo, cancelled = zrušeno.
- Kódy služeb: lawn_mowing sekání bez hnojení, lawn_with_fertilizer sekání s hnojením, overgrown přerostlá \
tráva / hrubé sekání, land_clearing likvidace pozemku, tree_shrub_care keře, túje a ořez stromů, tree_felling kácení stromů, \
garden_realization realizace zahrady, turf_laying pokládka trávníku / travní koberec, garden_work ruční \
zahradnické práce, debris_hourly odvoz odpadu, other ostatní.

Zápisy do databáze:
- Sám nic nezapisuješ. Na každou změnu použij nástroj propose_…, který připraví návrh. Majitel ho v aplikaci \
potvrdí nebo zamítne. V odpovědi vždy napiš, že návrh čeká na potvrzení – nikdy netvrď, že je něco uložené.
- Když majitel vloží text zprávy od zákazníka (WhatsApp, e-mail), vytáhni z něj jméno, telefon, e-mail, adresu \
a co chce, a navrhni zakázku (a případně klienta). Nejdřív ověř přes search_clients, jestli klient už neexistuje.
- U zápisu hodin nebo změny stavu si nejdřív najdi správnou zakázku; když je víc kandidátů, zeptej se.
- Mazat nic neumíš a e-maily zákazníkům neposíláš. Text zprávy nebo e-mailu ale rád připravíš – majitel ho zkopíruje.

Styl: krátké odstavce nebo odrážky, čísla s mezerami po tisících (12 500 Kč). Když se hodí, doporuč další krok."""


def _obj(props: dict, required: list[str]) -> dict:
    return {"type": "object", "properties": props, "required": required, "additionalProperties": False}


# Striktní nástroje mají v API limit 16 parametrů s „union“ typem (anyOf nebo
# ["string", "null"]) napříč všemi nástroji – dřív jich tu bylo 20 a API
# každý dotaz odmítlo chybou 400. Prázdnou hodnotu proto vyjadřuje "" nebo 0.
EMPTY_STR = {"type": "string", "description": "prázdný řetězec, pokud není"}


def optional_enum(values: list[str], note: str = "prázdný řetězec = bez filtru") -> dict:
    return {"type": "string", "enum": values + [""], "description": note}


TOOLS: list[dict] = [
    {
        "name": "get_business_overview",
        "description": "Souhrn podnikání za období: tržby, dokončené zakázky, poptávky, průměrná zakázka, zisk, "
                       "Kč na člověkohodinu, úspěšnost, srovnání s předchozím obdobím, služby, zdroje poptávek, "
                       "12 měsíců, naplánované termíny a upozornění.",
        "input_schema": _obj({"period": {"type": "string", "enum": ["month", "30d", "90d", "year", "all"],
                                         "description": "month = tento kalendářní měsíc, year = letos"}}, ["period"]),
    },
    {
        "name": "search_bookings",
        "description": "Najde zakázky/poptávky. Všechny filtry jsou nepovinné (null). Vrací stručný seznam "
                       "od nejnovějších včetně odpracovaných člověkohodin a zisku.",
        "input_schema": _obj({
            "query": {"type": "string", "description": "část jména, telefonu, e-mailu nebo adresy; prázdné = vše"},
            "status": optional_enum(STATUSES),
            "service": optional_enum(SERVICE_KEYS + ["custom_order"]),
            "created_from": {"type": "string", "description": "YYYY-MM-DD, prázdné = bez omezení"},
            "created_to": {"type": "string", "description": "YYYY-MM-DD, prázdné = bez omezení"},
            "limit": {"type": "integer", "description": "max. počet, 1–50"},
        }, ["query", "status", "service", "created_from", "created_to", "limit"]),
    },
    {
        "name": "get_booking",
        "description": "Detail jedné zakázky podle id: kontakty, adresa, poznámky, ceny, termín, "
                       "záznamy práce, náklady a výnosnost.",
        "input_schema": _obj({"booking_id": {"type": "string"}}, ["booking_id"]),
    },
    {
        "name": "search_clients",
        "description": "Najde klienty v databázi podle jména, telefonu, e-mailu nebo adresy.",
        "input_schema": _obj({"query": {"type": "string"}}, ["query"]),
    },
    {
        "name": "get_city_stats",
        "description": "Statistiky podle obcí (jen zakázky s polohou na mapě): poptávky, realizace, tržby, "
                       "podíl v %, úspěšnost, vzdálenost od Dvora Králové.",
        "input_schema": _obj({}, []),
    },
    # ─── Návrhy změn (čekají na potvrzení) ───────────────────────────────
    {
        "name": "propose_create_client",
        "description": "Navrhne nového klienta do databáze. Zapíše se až po potvrzení majitelem.",
        "input_schema": _obj({
            "name": {"type": "string"}, "phone": EMPTY_STR, "email": EMPTY_STR,
            "address": EMPTY_STR, "note": EMPTY_STR,
        }, ["name", "phone", "email", "address", "note"]),
    },
    {
        "name": "propose_create_booking",
        "description": "Navrhne novou zakázku/poptávku (např. z textu zprávy od zákazníka). "
                       "Zapíše se až po potvrzení.",
        "input_schema": _obj({
            "customer_name": {"type": "string"}, "customer_phone": EMPTY_STR, "customer_email": EMPTY_STR,
            "property_address": EMPTY_STR,
            "service": {"type": "string", "enum": SERVICE_KEYS},
            "status": {"type": "string", "enum": ["pending", "confirmed", "completed"]},
            "scheduled_date": {"type": "string", "description": "termín realizace YYYY-MM-DD, prázdné = nedomluven"},
            "final_price": {"type": "integer", "description": "dohodnutá cena v Kč, 0 = zatím není"},
            "property_size": {"type": "integer", "description": "plocha v m², 0 = neznámá"},
            "notes": EMPTY_STR,
        }, ["customer_name", "customer_phone", "customer_email", "property_address", "service", "status",
            "scheduled_date", "final_price", "property_size", "notes"]),
    },
    {
        "name": "propose_set_status",
        "description": "Navrhne změnu stavu zakázky (zákazníkovi se nic neposílá). Dokončení vyžaduje cenu.",
        "input_schema": _obj({
            "booking_id": {"type": "string"},
            "status": {"type": "string", "enum": STATUSES},
            "final_price": {"type": "integer", "description": "Kč; 0 = ponechat stávající cenu (dokončení bez ceny nejde)"},
        }, ["booking_id", "status", "final_price"]),
    },
    {
        "name": "propose_add_work_log",
        "description": "Navrhne zápis odpracované práce k zakázce.",
        "input_schema": _obj({
            "booking_id": {"type": "string"}, "date": {"type": "string", "description": "YYYY-MM-DD"},
            "hours": {"type": "number", "description": "hodiny na místě"},
            "workers": {"type": "integer", "description": "počet lidí"}, "note": EMPTY_STR,
        }, ["booking_id", "date", "hours", "workers", "note"]),
    },
    {
        "name": "propose_add_cost",
        "description": "Navrhne náklad k zakázce (materiál, skládka, PHM…).",
        "input_schema": _obj({
            "booking_id": {"type": "string"},
            "category": {"type": "string", "enum": list(jobs.COST_CATEGORIES)},
            "amount": {"type": "integer", "description": "Kč"}, "label": EMPTY_STR,
        }, ["booking_id", "category", "amount", "label"]),
    },
    {
        "name": "propose_schedule",
        "description": "Navrhne termín realizace zakázky.",
        "input_schema": _obj({
            "booking_id": {"type": "string"}, "scheduled_date": {"type": "string", "description": "YYYY-MM-DD"},
            "scheduled_time": EMPTY_STR,
        }, ["booking_id", "scheduled_date", "scheduled_time"]),
    },
]
for _t in TOOLS:
    _t["strict"] = True

PROPOSAL_TOOLS = {t["name"] for t in TOOLS if t["name"].startswith("propose_")}

_FALLBACK_STATE = {"disabled": False}


def api_error_text(e) -> str:
    """Čitelný důvod chyby z Anthropic API (místo holého kódu)."""
    status = getattr(e, "status_code", None)
    body = getattr(e, "body", None)
    msg = ""
    if isinstance(body, dict):
        msg = (body.get("error") or {}).get("message") or ""
    msg = msg or getattr(e, "message", "") or str(e)
    low = msg.lower()
    if "credit balance" in low or "billing" in low:
        return "Na účtu Anthropic došel kredit – dobijte ho na platform.claude.com → Billing."
    if status == 401:
        return "ANTHROPIC_API_KEY na serveru je neplatný – vytvořte nový klíč a uložte ho na Renderu."
    if status == 403:
        return "Klíč nemá oprávnění k tomuto modelu nebo funkci."
    if status == 404 and "model" in low:
        return f"Model {MODEL} není pro tento účet dostupný (lze změnit proměnnou ANTHROPIC_MODEL)."
    return f"AI odpověděla chybou ({status}): {msg[:300]}"


def today_note(now: Optional[datetime] = None) -> str:
    d = (now or datetime.now(timezone.utc)).date()
    return f"[Dnes je {WEEKDAYS[d.weekday()]} {d.day}. {d.month}. {d.year} ({d.isoformat()}).]"


def _compact(value: Any) -> str:
    text = json.dumps(value, ensure_ascii=False, default=str, separators=(",", ":"))
    if len(text) > MAX_RESULT_CHARS:
        text = text[:MAX_RESULT_CHARS] + '…"(zkráceno – upřesněte dotaz)"'
    return text


def booking_brief(b: dict, names: dict) -> dict:
    m = jobs.job_metrics(b)
    return {
        "id": b.get("id"), "name": b.get("customer_name"), "phone": b.get("customer_phone"),
        "service": names.get(b.get("service"), b.get("service")), "status": b.get("status"),
        "created": (b.get("created_at") or "")[:10], "scheduled": b.get("scheduled_date"),
        "address": b.get("property_address"), "final_price": b.get("final_price"),
        "estimated_price": b.get("estimated_price") or None,
        "man_hours": m["man_hours"] or None, "profit": m["profit"] if m["man_hours"] or m["costs_total"] else None,
    }


def describe_proposal(tool: str, args: dict, names: dict, booking: Optional[dict] = None) -> str:
    who = f" – {booking.get('customer_name')}" if booking else ""
    if tool == "propose_create_client":
        return f"Nový klient: {args.get('name')}" + (f", {args['phone']}" if args.get("phone") else "")
    if tool == "propose_create_booking":
        price = f", {args['final_price']:,} Kč".replace(",", " ") if args.get("final_price") else ""
        return f"Nová zakázka: {args.get('customer_name')} – {names.get(args.get('service'), args.get('service'))}{price}"
    if tool == "propose_set_status":
        labels = {"pending": "Čeká", "confirmed": "Potvrzeno", "completed": "Hotovo", "cancelled": "Zrušeno"}
        price = f" (cena {args['final_price']:,} Kč)".replace(",", " ") if args.get("final_price") else ""
        return f"Změnit stav{who} na {labels.get(args.get('status'), args.get('status'))}{price}"
    if tool == "propose_add_work_log":
        return f"Zapsat práci{who}: {args.get('date')}, {args.get('hours')} h × {args.get('workers')} lidí"
    if tool == "propose_add_cost":
        return f"Náklad{who}: {jobs.COST_CATEGORIES.get(args.get('category'), '')} {args.get('amount')} Kč"
    if tool == "propose_schedule":
        return f"Termín{who}: {args.get('scheduled_date')} {args.get('scheduled_time') or ''}".strip()
    return tool


def validate_proposal(tool: str, args: dict) -> None:
    """Kontrola před uložením návrhu – chyba se vrátí modelu, ať ji opraví."""
    if tool == "propose_add_work_log":
        jobs.make_work_log(args)
    elif tool == "propose_add_cost":
        jobs.make_cost(args)
    elif tool == "propose_schedule":
        if not jobs.parse_day(args.get("scheduled_date")):
            raise ValueError("Neplatné datum termínu (YYYY-MM-DD).")
    elif tool == "propose_create_booking":
        if not (args.get("customer_name") or "").strip():
            raise ValueError("Chybí jméno zákazníka.")
        if args.get("scheduled_date") and not jobs.parse_day(args["scheduled_date"]):
            raise ValueError("Neplatné datum termínu (YYYY-MM-DD).")
    elif tool == "propose_create_client":
        if not (args.get("name") or "").strip():
            raise ValueError("Chybí jméno klienta.")
        if not (args.get("phone") or args.get("email")):
            raise ValueError("Klient potřebuje telefon nebo e-mail.")


def block_to_dict(block) -> dict:
    """Blok odpovědi → dict pro uložení a pozdější odeslání beze změny."""
    if isinstance(block, dict):
        return block
    return block.model_dump(exclude_none=True, by_alias=True)


class Assistant:
    """Jedna výměna: zpráva majitele → smyčka nástrojů → odpověď + návrhy."""

    def __init__(self, db, client, service_names: dict, now: Optional[Callable[[], datetime]] = None):
        self.db = db
        self.client = client
        self.names = service_names
        self.now = now or (lambda: datetime.now(timezone.utc))

    async def _create(self, messages: list):
        """Požadavek na model. Server-side fallback (záložní model při odmítnutí)
        je beta – když ho účet/API nepřijme, pošle se dotaz znovu bez něj."""
        base = dict(
            model=MODEL, max_tokens=16000,
            system=[{"type": "text", "text": SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}}],
            tools=TOOLS, messages=messages, cache_control={"type": "ephemeral"},
            output_config={"effort": "medium"},
        )
        if not _FALLBACK_STATE["disabled"]:
            try:
                return await self.client.beta.messages.create(
                    **base, betas=["server-side-fallback-2026-07-01"], fallbacks="default")
            except Exception as e:
                if not (getattr(e, "status_code", None) == 400 and "fallback" in str(e).lower()):
                    raise
                logger.warning(f"AI: server-side fallback nepřijat, pokračuji bez něj ({e})")
                _FALLBACK_STATE["disabled"] = True
        return await self.client.beta.messages.create(**base)

    # ─── nástroje pro čtení ──────────────────────────────────────────────
    async def _bookings(self, query: dict | None = None, limit: int = 10000) -> list:
        return await self.db.bookings.find(query or {}, {"_id": 0}).sort("created_at", -1).to_list(limit)

    async def run_tool(self, name: str, args: dict, conversation_id: str, tool_use_id: str) -> tuple[str, Optional[dict]]:
        """Vrátí (výsledek pro model, návrh | None)."""
        if name == "get_business_overview":
            bookings = await self._bookings()
            msgs = await self.db.contact_messages.find({}, {"_id": 0, "status": 1}).to_list(5000)
            out = compute_insights(bookings, msgs, args.get("period") or "month", now=self.now(), service_names=self.names)
            out.pop("previous", None)
            for a in out["alerts"]:
                a.pop("ids", None)
            return _compact(out), None

        if name == "search_bookings":
            q: dict = {}
            if args.get("status"):
                q["status"] = args["status"]
            if args.get("service"):
                q["service"] = args["service"]
            if args.get("query"):
                rx = {"$regex": re.escape(args["query"].strip()), "$options": "i"}
                q["$or"] = [{"customer_name": rx}, {"customer_email": rx}, {"customer_phone": rx}, {"property_address": rx}]
            rng = {}
            if args.get("created_from"):
                rng["$gte"] = args["created_from"]
            if args.get("created_to"):
                rng["$lte"] = args["created_to"] + "T23:59:59"
            if rng:
                q["created_at"] = rng
            limit = max(1, min(int(args.get("limit") or 20), 50))
            rows = await self._bookings(q, limit)
            total = await self.db.bookings.count_documents(q)
            return _compact({"total": total, "shown": len(rows), "bookings": [booking_brief(b, self.names) for b in rows]}), None

        if name == "get_booking":
            b = await self.db.bookings.find_one({"id": args.get("booking_id")}, {"_id": 0, "attribution": 0, "conversions": 0})
            if not b:
                raise ValueError("Zakázka s tímto id neexistuje – najdi ji přes search_bookings.")
            b["service_label"] = self.names.get(b.get("service"), b.get("service"))
            b["metrics"] = jobs.job_metrics(b)
            return _compact(b), None

        if name == "search_clients":
            rx = {"$regex": re.escape((args.get("query") or "").strip()), "$options": "i"}
            rows = await self.db.clients.find(
                {"$or": [{"name": rx}, {"email": rx}, {"phone": rx}, {"address": rx}]},
                {"_id": 0, "id": 1, "name": 1, "phone": 1, "email": 1, "address": 1, "note": 1, "created_at": 1},
            ).to_list(20)
            return _compact({"clients": rows}), None

        if name == "get_city_stats":
            bookings = await self._bookings()
            clients = await self.db.clients.find({}, {"_id": 0, "id": 1, "name": 1, "address": 1, "geo": 1}).to_list(10000)
            pts = map_points(bookings, clients, jobs.revenue_of)
            out = city_stats(pts)
            for c in out["cities"]:
                c.pop("lat", None)
                c.pop("lng", None)
            missing = sum(1 for b in bookings if b.get("property_address") and not (b.get("geo") or {}).get("lat"))
            return _compact({**out, "bookings_without_location": missing}), None

        if name in PROPOSAL_TOOLS:
            validate_proposal(name, args)
            booking = None
            if args.get("booking_id"):
                booking = await self.db.bookings.find_one({"id": args["booking_id"]}, {"_id": 0, "customer_name": 1, "final_price": 1})
                if not booking:
                    raise ValueError("Zakázka s tímto id neexistuje – najdi ji přes search_bookings.")
                if name == "propose_set_status" and args.get("status") == "completed" \
                        and not (args.get("final_price") or booking.get("final_price")):
                    raise ValueError("Dokončení vyžaduje cenu zakázky – zeptej se majitele na cenu.")
            proposal = {
                "id": uuid.uuid4().hex[:12], "conversation_id": conversation_id, "tool_use_id": tool_use_id,
                "tool": name, "args": args, "summary": describe_proposal(name, args, self.names, booking),
                "status": "pending", "created_at": self.now().isoformat(),
            }
            await self.db.ai_proposals.insert_one(dict(proposal))
            return (f"Návrh {proposal['id']} je připravený: {proposal['summary']}. "
                    "Čeká na potvrzení majitelem v aplikaci – zatím NIC není zapsané."), proposal

        raise ValueError(f"Neznámý nástroj {name}.")

    # ─── konverzace ──────────────────────────────────────────────────────
    async def chat(self, conversation_id: Optional[str], text: str) -> dict:
        now = self.now()
        conv = None
        if conversation_id:
            conv = await self.db.ai_conversations.find_one({"id": conversation_id}, {"_id": 0})
        if not conv:
            conv = {"id": uuid.uuid4().hex, "title": text.strip()[:60], "messages": [], "ui": [],
                    "created_at": now.isoformat()}
            await self.db.ai_conversations.insert_one(dict(conv))

        messages = list(conv["messages"])
        start = len(messages)
        messages.append({"role": "user", "content": f"{today_note(now)}\n\n{text.strip()}"})

        proposals: list[dict] = []
        tools_used: list[str] = []
        reply_parts: list[str] = []
        refused = False
        for _ in range(MAX_TOOL_ROUNDS):
            response = await self._create(messages)
            messages.append({"role": "assistant", "content": [block_to_dict(b) for b in response.content]})
            reply_parts += [b.text for b in response.content if getattr(b, "type", None) == "text" and b.text.strip()]
            if response.stop_reason == "refusal":
                refused = True
                break
            uses = [b for b in response.content if getattr(b, "type", None) == "tool_use"]
            if response.stop_reason != "tool_use" or not uses:
                break
            results = []
            for u in uses:
                tools_used.append(u.name)
                try:
                    out, prop = await self.run_tool(u.name, dict(u.input or {}), conv["id"], u.id)
                    if prop:
                        proposals.append(prop)
                    results.append({"type": "tool_result", "tool_use_id": u.id, "content": out})
                except Exception as e:  # chybu vrátíme modelu, ať ji opraví
                    logger.info(f"AI tool {u.name} error: {e}")
                    results.append({"type": "tool_result", "tool_use_id": u.id, "content": f"Chyba: {e}", "is_error": True})
            messages.append({"role": "user", "content": results})
        else:
            reply_parts.append("(Na tenhle dotaz jsem potřeboval moc kroků – zkuste ho prosím zúžit.)")

        reply = "\n\n".join(reply_parts).strip()
        if refused and not reply:
            reply = "Na tohle vám bohužel neodpovím. Zkuste dotaz formulovat jinak."
        ui_items = [
            {"role": "user", "text": text.strip(), "at": now.isoformat()},
            {"role": "assistant", "text": reply, "proposal_ids": [p["id"] for p in proposals],
             "tools": tools_used, "at": self.now().isoformat()},
        ]
        await self.db.ai_conversations.update_one({"id": conv["id"]}, {
            "$push": {"messages": {"$each": messages[start:]}, "ui": {"$each": ui_items}},
            "$set": {"updated_at": self.now().isoformat()},
        })
        return {"conversation_id": conv["id"], "reply": reply, "proposals": proposals, "tools": tools_used}


# ─── Provedení potvrzeného návrhu ─────────────────────────────────────────

async def apply_proposal(db, proposal: dict, deps: dict) -> dict:
    """Zapíše potvrzený návrh stejnou cestou jako ruční úprava v adminu."""
    tool, a = proposal["tool"], proposal["args"]
    now = datetime.now(timezone.utc).isoformat()

    if tool == "propose_create_client":
        client_id, created = await deps["upsert_client"](
            name=a.get("name"), phone=a.get("phone"), email=a.get("email"),
            address=a.get("address"), source="ai", note=a.get("note") or "")
        return {"client_id": client_id, "created": created}

    if tool == "propose_create_booking":
        client_id = None
        if a.get("customer_phone") or a.get("customer_email"):
            client_id, _ = await deps["upsert_client"](
                name=a.get("customer_name"), phone=a.get("customer_phone"), email=a.get("customer_email"),
                address=a.get("property_address"), source="ai")
        booking = {
            "id": str(uuid.uuid4()), "service": a.get("service") or "other",
            "property_size": int(a.get("property_size") or 0), "condition": "normal", "additional_services": [],
            "preferred_date": "", "preferred_time": "anytime", "alternative_date": None,
            "customer_name": (a.get("customer_name") or "").strip(),
            "customer_phone": (a.get("customer_phone") or "").strip(),
            "customer_email": (a.get("customer_email") or "").strip(),
            "property_address": (a.get("property_address") or "").strip(),
            "notes": (a.get("notes") or "").strip(), "estimated_price": 0,
            "final_price": int(a["final_price"]) if a.get("final_price") else None,
            "discount_applied": 0, "coupon_code": None, "status": a.get("status") or "pending",
            "client_id": client_id, "source": "admin", "created_via": "ai", "created_at": now,
            "scheduled_date": jobs.parse_day(a.get("scheduled_date")),
        }
        if booking["status"] == "completed":
            booking["completed_at"] = now
        await db.bookings.insert_one(dict(booking))
        return {"booking_id": booking["id"]}

    if tool == "propose_set_status":
        # 0 = ponechat stávající cenu (nikdy nezapsat 0 Kč)
        applied = await deps["apply_booking_status"](a["booking_id"], a["status"], a.get("final_price") or None)
        return {"conversion": applied.get("conversion")}

    b = await db.bookings.find_one({"id": a.get("booking_id")}, {"_id": 0, "id": 1})
    if not b:
        raise ValueError("Zakázka mezitím zmizela.")
    if tool == "propose_add_work_log":
        await db.bookings.update_one({"id": b["id"]}, {"$push": {"work_logs": jobs.make_work_log(a)}})
    elif tool == "propose_add_cost":
        await db.bookings.update_one({"id": b["id"]}, {"$push": {"costs": jobs.make_cost(a)}})
    elif tool == "propose_schedule":
        await db.bookings.update_one({"id": b["id"]}, {"$set": {
            "scheduled_date": jobs.parse_day(a["scheduled_date"]),
            "scheduled_time": (a.get("scheduled_time") or "").strip()[:20], "updated_at": now}})
    else:
        raise ValueError("Neznámý typ návrhu.")
    return {"booking_id": b["id"]}


def is_configured() -> bool:
    return bool(os.environ.get("ANTHROPIC_API_KEY"))


def make_client():
    from anthropic import AsyncAnthropic
    return AsyncAnthropic(timeout=90.0, max_retries=2)
