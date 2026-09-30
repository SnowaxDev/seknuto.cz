"""AI asistent: smyčka nástrojů, návrhy změn a jejich potvrzení.

Model je nahrazený skriptem odpovědí – nic se neposílá do Anthropic API.
"""
import asyncio
import copy
from types import SimpleNamespace

import pytest

from admin_ext import ai
from fakedb import FakeDb

NAMES = {"lawn_mowing": "Sekání trávy (bez hnojení)"}


class Block(SimpleNamespace):
    def model_dump(self, **kw):
        return {k: v for k, v in vars(self).items() if v is not None}


def text(t):
    return Block(type="text", text=t)


def tool(name, input, id):
    return Block(type="tool_use", name=name, input=input, id=id)


class ScriptedClient:
    """Vrací připravené odpovědi a zaznamenává požadavky."""

    def __init__(self, responses):
        self.responses = list(responses)
        self.requests = []
        self.beta = SimpleNamespace(messages=SimpleNamespace(create=self._create))

    async def _create(self, **kw):
        self.requests.append(copy.deepcopy(kw))
        content, stop = self.responses.pop(0)
        return SimpleNamespace(content=content, stop_reason=stop)


def make_db():
    return FakeDb(
        bookings=[{"id": "b1", "customer_name": "Jana Nováková", "customer_phone": "730111222",
                   "service": "lawn_mowing", "status": "confirmed", "final_price": 3500,
                   "created_at": "2026-09-20T08:00:00+00:00", "property_address": "Husova 12, Dvůr Králové"}],
        clients=[], contact_messages=[],
    )


def run(coro):
    return asyncio.run(coro)


def test_navrh_zapisu_prace_nic_nezapise_dokud_se_nepotvrdi():
    db = make_db()
    client = ScriptedClient([
        ([tool("search_bookings", {"query": "Nováková", "status": None, "service": None, "created_from": None,
                                   "created_to": None, "limit": 5}, "t1")], "tool_use"),
        ([tool("propose_add_work_log", {"booking_id": "b1", "date": "2026-09-29", "hours": 3, "workers": 2,
                                        "note": None}, "t2")], "tool_use"),
        ([text("Připravil jsem zápis 3 h × 2 lidi. Čeká na vaše potvrzení.")], "end_turn"),
    ])
    out = run(ai.Assistant(db, client, NAMES).chat(None, "Zapiš u Novákové včera 3 hodiny, byli jsme dva"))

    assert out["tools"] == ["search_bookings", "propose_add_work_log"]
    assert len(out["proposals"]) == 1 and "3 h × 2 lidí" in out["proposals"][0]["summary"]
    assert "Čeká na vaše potvrzení" in out["reply"]
    # Do zakázky se zatím nic nezapsalo
    assert "work_logs" not in db.bookings.docs[0]
    # Model dostal výsledek hledání i potvrzení, že návrh čeká
    second = client.requests[1]["messages"]
    assert "Jana Nováková" in second[-1]["content"][0]["content"]
    assert "zatím NIC není zapsané" in client.requests[2]["messages"][-1]["content"][0]["content"]
    # První zpráva nese dnešní datum, systémový prompt se cachuje
    assert client.requests[0]["messages"][0]["content"].startswith("[Dnes je")
    assert client.requests[0]["system"][0]["cache_control"] == {"type": "ephemeral"}
    assert client.requests[0]["model"] == "claude-sonnet-5-5"
    assert all(t["strict"] for t in client.requests[0]["tools"])

    # Konverzace je uložená a jde na ni navázat (append-only historie)
    conv = db.ai_conversations.docs[0]
    assert [m["role"] for m in conv["messages"]] == ["user", "assistant", "user", "assistant", "user", "assistant"]
    assert conv["ui"][1]["proposal_ids"] == [out["proposals"][0]["id"]]

    # Potvrzení majitelem → zápis
    prop = db.ai_proposals.docs[0]
    run(ai.apply_proposal(db, prop, deps={}))
    log = db.bookings.docs[0]["work_logs"][0]
    assert log["hours"] == 3 and log["workers"] == 2 and log["date"] == "2026-09-29"


def test_navazani_na_konverzaci_posila_celou_historii():
    db = make_db()
    client = ScriptedClient([([text("Ahoj")], "end_turn"), ([text("Znovu ahoj")], "end_turn")])
    first = run(ai.Assistant(db, client, NAMES).chat(None, "ahoj"))
    run(ai.Assistant(db, client, NAMES).chat(first["conversation_id"], "a znovu"))
    msgs = client.requests[1]["messages"]
    assert [m["role"] for m in msgs] == ["user", "assistant", "user"]
    assert msgs[1]["content"] == [{"type": "text", "text": "Ahoj"}]


def test_chybny_navrh_se_vrati_modelu_jako_chyba():
    db = make_db()
    db.bookings.docs[0]["final_price"] = None
    client = ScriptedClient([
        ([tool("propose_set_status", {"booking_id": "b1", "status": "completed", "final_price": None}, "t1")], "tool_use"),
        ([text("Jakou cenu mám zapsat?")], "end_turn"),
    ])
    out = run(ai.Assistant(db, client, NAMES).chat(None, "Novákova je hotová"))
    result = client.requests[1]["messages"][-1]["content"][0]
    assert result["is_error"] is True and "cenu" in result["content"]
    assert out["proposals"] == [] and db.ai_proposals.docs == []


def test_neexistujici_zakazka_a_nesmyslne_hodiny():
    db = make_db()
    client = ScriptedClient([
        ([tool("propose_add_work_log", {"booking_id": "nic", "date": "2026-09-29", "hours": 2, "workers": 1, "note": None}, "a"),
          tool("propose_add_work_log", {"booking_id": "b1", "date": "2026-09-29", "hours": 30, "workers": 1, "note": None}, "b")],
         "tool_use"),
        ([text("Opravím to.")], "end_turn"),
    ])
    run(ai.Assistant(db, client, NAMES).chat(None, "zapiš"))
    results = client.requests[1]["messages"][-1]["content"]
    # Oba výsledky v jedné zprávě, oba jako chyba
    assert [r["tool_use_id"] for r in results] == ["a", "b"]
    assert all(r["is_error"] for r in results)


def test_odmitnuti_modelu():
    db = make_db()
    client = ScriptedClient([([], "refusal")])
    out = run(ai.Assistant(db, client, NAMES).chat(None, "…"))
    assert "neodpovím" in out["reply"]


def test_zakazka_z_textu_zalozi_klienta_i_zakazku():
    db = make_db()
    calls = []

    async def upsert_client(**kw):
        calls.append(kw)
        return "c1", True

    prop = {"tool": "propose_create_booking", "args": {
        "customer_name": "Petr Svoboda", "customer_phone": "731 222 333", "customer_email": None,
        "property_address": "Trutnov, Horská 5", "service": "lawn_mowing", "status": "pending",
        "scheduled_date": "2026-10-05", "final_price": None, "property_size": 600, "notes": "psal přes WhatsApp"}}
    out = run(ai.apply_proposal(db, prop, deps={"upsert_client": upsert_client}))
    b = next(x for x in db.bookings.docs if x["id"] == out["booking_id"])
    assert b["client_id"] == "c1" and b["created_via"] == "ai" and b["scheduled_date"] == "2026-10-05"
    assert calls[0]["source"] == "ai"


def test_zmena_stavu_jde_pres_apply_booking_status():
    seen = {}

    async def apply_status(bid, status, price):
        seen.update(bid=bid, status=status, price=price)
        return {"conversion": {"status": "sent"}}

    out = run(ai.apply_proposal(make_db(), {"tool": "propose_set_status",
                                            "args": {"booking_id": "b1", "status": "completed", "final_price": 4200}},
                                deps={"apply_booking_status": apply_status}))
    assert seen == {"bid": "b1", "status": "completed", "price": 4200}
    assert out["conversion"]["status"] == "sent"


def test_nastroje_maji_striktni_schemata():
    for t in ai.TOOLS:
        schema = t["input_schema"]
        assert schema["additionalProperties"] is False
        assert set(schema["required"]) == set(schema["properties"]), t["name"]


def test_nastroje_splnuji_limity_striktniho_rezimu_api():
    """API: max 20 striktních nástrojů, 24 nepovinných a 16 „union“ parametrů
    napříč schématy – jinak každý dotaz skončí chybou 400."""
    strict = [t for t in ai.TOOLS if t.get("strict")]
    assert len(strict) <= 20
    optional = union = 0
    for t in strict:
        schema = t["input_schema"]
        optional += len(set(schema["properties"]) - set(schema["required"]))
        for prop in schema["properties"].values():
            if "anyOf" in prop or isinstance(prop.get("type"), list):
                union += 1
    assert optional <= 24 and union <= 16, (optional, union)


def test_nula_u_ceny_nezapise_0_kc():
    seen = {}

    async def apply_status(bid, status, price):
        seen["price"] = price
        return {}

    run(ai.apply_proposal(make_db(), {"tool": "propose_set_status", "args": {"booking_id": "b1", "status": "confirmed", "final_price": 0}},
                          deps={"apply_booking_status": apply_status}))
    assert seen["price"] is None


class Err400(Exception):
    status_code = 400


def test_bez_fallbacku_kdyz_ho_api_neprijme():
    ai._FALLBACK_STATE["disabled"] = False
    calls = []

    async def create(**kw):
        calls.append(kw)
        if "fallbacks" in kw:
            raise Err400("fallbacks: unsupported for this model")
        return SimpleNamespace(content=[text("OK")], stop_reason="end_turn")

    client = SimpleNamespace(beta=SimpleNamespace(messages=SimpleNamespace(create=create)))
    out = run(ai.Assistant(make_db(), client, NAMES).chat(None, "ahoj"))
    assert out["reply"] == "OK" and "fallbacks" in calls[0] and "fallbacks" not in calls[1]
    ai._FALLBACK_STATE["disabled"] = False


def test_citelna_chyba_api():
    e = SimpleNamespace(status_code=400, body={"error": {"message": "Your credit balance is too low to access the Anthropic API."}})
    assert "došel kredit" in ai.api_error_text(e)
    e2 = SimpleNamespace(status_code=400, body={"error": {"message": "tools.3: something"}})
    assert ai.api_error_text(e2) == "AI odpověděla chybou (400): tools.3: something"
