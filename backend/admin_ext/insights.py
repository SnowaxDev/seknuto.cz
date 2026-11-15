"""Výpočty pro přehled v adminu – z listu objednávek, bez databáze."""
from __future__ import annotations

from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from typing import Optional

from .jobs import job_day, job_metrics, parse_day, revenue_of

PERIODS = {"30d": 30, "90d": 90, "month": None, "year": None, "all": None}


def period_range(period: str, today: date) -> tuple[Optional[date], date]:
    """(od, do) včetně. `od` None = od počátku."""
    if period == "month":
        return today.replace(day=1), today
    if period == "year":
        return today.replace(month=1, day=1), today
    if period == "all":
        return None, today
    days = PERIODS.get(period) or 30
    return today - timedelta(days=days - 1), today


def previous_range(start: Optional[date], end: date) -> Optional[tuple[date, date]]:
    """Stejně dlouhé předchozí období (pro srovnání), u „vše" žádné."""
    if start is None:
        return None
    length = (end - start).days + 1
    prev_end = start - timedelta(days=1)
    return prev_end - timedelta(days=length - 1), prev_end


def _in(day: Optional[str], start: Optional[date], end: date) -> bool:
    if not day:
        return False
    d = date.fromisoformat(day)
    return (start is None or d >= start) and d <= end


def lead_source(b: dict) -> str:
    """Odkud poptávka přišla – z atribuce uložené při odeslání formuláře."""
    if b.get("source") == "admin":
        return "Zadáno ručně"
    attr = b.get("attribution") or {}
    if attr.get("gclid") or attr.get("gbraid") or attr.get("wbraid"):
        return "Google Ads"
    src = (attr.get("utm_source") or "").strip().lower()
    if src:
        known = {"google": "Google", "facebook": "Facebook", "fb": "Facebook", "instagram": "Instagram",
                 "ig": "Instagram", "seznam": "Seznam", "sklik": "Seznam (Sklik)", "firmy": "Firmy.cz",
                 "whatsapp": "WhatsApp", "email": "E-mail", "newsletter": "E-mail"}
        for k, label in known.items():
            if k in src:
                return label
        return src[:30]
    # Bez reklamních parametrů rozhoduje doména, odkud návštěvník přišel.
    # firmy.cz patří Seznamu – proto se kontroluje dřív než seznam.
    ref = (attr.get("referrer") or "").strip().lower()
    if ref:
        if "firmy.cz" in ref:
            return "Firmy.cz"
        if "google." in ref:
            return "Google (organicky)"
        if "seznam.cz" in ref:
            return "Seznam (organicky)"
        if "bing." in ref:
            return "Bing (organicky)"
        if "facebook." in ref or ref.endswith("fb.com"):
            return "Facebook"
        if "instagram." in ref:
            return "Instagram"
        if "smyjemeto.cz" in ref:
            return "Smyjemeto.cz"
        return ref[:30]
    return "Web (přímo / neznámo)"


def plural(n: int, one: str, few: str, many: str) -> str:
    return one if n == 1 else few if 2 <= n <= 4 else many


def _age(hours: float) -> str:
    days = int(hours // 24)
    return f"{days} {plural(days, 'den', 'dny', 'dní')}"


def _pct(part, whole) -> Optional[float]:
    return round(100 * part / whole, 1) if whole else None


def _delta(cur, prev) -> Optional[float]:
    if prev in (None, 0) or cur is None:
        return None
    return round(100 * (cur - prev) / prev, 1)


def _period_kpis(bookings: list, start: Optional[date], end: date) -> dict:
    leads = [b for b in bookings if _in(parse_day(b.get("created_at")), start, end)]
    done = [b for b in bookings if b.get("status") == "completed" and _in(job_day(b), start, end)]
    revenue = sum(revenue_of(b) for b in done)
    costs = sum(job_metrics(b)["costs_total"] for b in done)
    man_hours = 0.0
    revenue_logged = 0
    for b in bookings:
        for l in b.get("work_logs") or []:
            if _in(l.get("date"), start, end):
                man_hours += float(l.get("hours") or 0) * int(l.get("workers") or 1)
    for b in done:
        if job_metrics(b)["man_hours"]:
            revenue_logged += revenue_of(b)
    logged_mh = sum(job_metrics(b)["man_hours"] for b in done)
    decided = [b for b in leads if b.get("status") in ("completed", "cancelled")]
    won = [b for b in leads if b.get("status") == "completed"]
    return {
        "leads": len(leads),
        "completed": len(done),
        "revenue": revenue,
        "costs": costs,
        "profit": revenue - costs,
        "avg_order": round(revenue / len(done)) if done else None,
        "man_hours": round(man_hours, 1),
        # Kč/člověkohodinu jen ze zakázek, které mají hodiny zapsané
        "revenue_per_man_hour": round(revenue_logged / logged_mh) if logged_mh else None,
        "win_rate": _pct(len(won), len(decided)),
        "lead_to_job": _pct(len(won), len(leads)),
    }


def _monthly(bookings: list, today: date, months: int = 12) -> list:
    keys = []
    y, m = today.year, today.month
    for _ in range(months):
        keys.append(f"{y:04d}-{m:02d}")
        m -= 1
        if m == 0:
            y, m = y - 1, 12
    keys.reverse()
    rev = defaultdict(int)
    leads = Counter()
    jobs = Counter()
    for b in bookings:
        created = parse_day(b.get("created_at"))
        if created:
            leads[created[:7]] += 1
        if b.get("status") == "completed":
            d = job_day(b)
            if d:
                rev[d[:7]] += revenue_of(b)
                jobs[d[:7]] += 1
    return [{"month": k, "revenue": rev[k], "leads": leads[k], "completed": jobs[k]} for k in keys]


def compute_insights(bookings: list, messages: list, period: str = "month",
                     now: Optional[datetime] = None, service_names: Optional[dict] = None) -> dict:
    now = now or datetime.now(timezone.utc)
    today = now.date()
    service_names = service_names or {}
    start, end = period_range(period, today)
    cur = _period_kpis(bookings, start, end)
    prev_rng = previous_range(start, end)
    prev = _period_kpis(bookings, *prev_rng) if prev_rng else None
    deltas = {k: _delta(cur[k], prev[k]) for k in ("leads", "completed", "revenue", "avg_order")} if prev else {}

    # Služby: počet dokončených a tržby v období
    by_service = defaultdict(lambda: {"completed": 0, "revenue": 0, "leads": 0})
    for b in bookings:
        key = b.get("service") or "other"
        if _in(parse_day(b.get("created_at")), start, end):
            by_service[key]["leads"] += 1
        if b.get("status") == "completed" and _in(job_day(b), start, end):
            by_service[key]["completed"] += 1
            by_service[key]["revenue"] += revenue_of(b)
    services = sorted(
        ({"service": k, "label": service_names.get(k, k), **v} for k, v in by_service.items()),
        key=lambda s: (s["revenue"], s["leads"]), reverse=True)

    # Zdroje poptávek a jejich úspěšnost
    src = defaultdict(lambda: {"leads": 0, "completed": 0, "revenue": 0})
    for b in bookings:
        if not _in(parse_day(b.get("created_at")), start, end):
            continue
        s = src[lead_source(b)]
        s["leads"] += 1
        if b.get("status") == "completed":
            s["completed"] += 1
            s["revenue"] += revenue_of(b)
    sources = sorted(({"source": k, **v, "win_rate": _pct(v["completed"], v["leads"])} for k, v in src.items()),
                     key=lambda s: s["leads"], reverse=True)

    # Stavy (trychtýř) – všechny objednávky
    status_counts = Counter(b.get("status") or "pending" for b in bookings)

    # Agenda: naplánované zakázky na 14 dní dopředu (+ po termínu nedokončené)
    agenda = []
    horizon = today + timedelta(days=14)
    for b in bookings:
        d = parse_day(b.get("scheduled_date"))
        if not d or b.get("status") in ("completed", "cancelled"):
            continue
        day = date.fromisoformat(d)
        if day <= horizon:
            agenda.append({
                "id": b.get("id"), "date": d, "time": b.get("scheduled_time") or "",
                "customer_name": b.get("customer_name"), "service": b.get("service"),
                "service_label": service_names.get(b.get("service"), b.get("service")),
                "address": b.get("property_address"), "phone": b.get("customer_phone"),
                "status": b.get("status"), "overdue": day < today,
            })
    agenda.sort(key=lambda a: (a["date"], a["time"]))

    # Upozornění – věci, které chtějí akci
    alerts = []
    pending = [b for b in bookings if b.get("status") == "pending"]
    stale = []
    for b in pending:
        try:
            created = datetime.fromisoformat(str(b.get("created_at")).replace("Z", "+00:00"))
        except ValueError:
            continue
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        age_h = (now - created).total_seconds() / 3600
        if age_h > 24:
            stale.append((age_h, b))
    if stale:
        stale.sort(key=lambda x: -x[0])
        alerts.append({
            "kind": "stale_pending", "level": "serious", "count": len(stale),
            "text": (f"{len(stale)} {plural(len(stale), 'poptávka čeká', 'poptávky čekají', 'poptávek čeká')} "
                     f"na reakci déle než 24 h (nejstarší {_age(stale[0][0])})."),
            "ids": [b.get("id") for _, b in stale[:20]],
        })
    unscheduled = [b for b in bookings if b.get("status") == "confirmed" and not b.get("scheduled_date")]
    if unscheduled:
        alerts.append({"kind": "unscheduled", "level": "warning", "count": len(unscheduled),
                       "text": f"{len(unscheduled)} {plural(len(unscheduled), 'potvrzená zakázka nemá', 'potvrzené zakázky nemají', 'potvrzených zakázek nemá')} termín.",
                       "ids": [b.get("id") for b in unscheduled[:20]]})
    no_logs = [b for b in bookings if b.get("status") == "completed" and not b.get("work_logs")
               and _in(job_day(b), start, end)]
    if no_logs:
        alerts.append({"kind": "no_logs", "level": "info", "count": len(no_logs),
                       "text": f"{len(no_logs)} {plural(len(no_logs), 'dokončená zakázka nemá', 'dokončené zakázky nemají', 'dokončených zakázek nemá')} zapsané hodiny – bez nich nevidíte výnosnost.",
                       "ids": [b.get("id") for b in no_logs[:20]]})
    conv_err = [b for b in bookings
                if any((v or {}).get("status") in ("error", "retry") for v in (b.get("conversions") or {}).values())]
    if conv_err:
        alerts.append({"kind": "conversion_errors", "level": "warning", "count": len(conv_err),
                       "text": f"{len(conv_err)} {plural(len(conv_err), 'zakázka má', 'zakázky mají', 'zakázek má')} neodeslanou konverzi do Google Ads.",
                       "ids": [b.get("id") for b in conv_err[:20]]})
    new_msgs = sum(1 for m in messages if m.get("status") == "new")
    if new_msgs:
        alerts.append({"kind": "new_messages", "level": "info", "count": new_msgs,
                       "text": f"{new_msgs} {plural(new_msgs, 'nepřečtená zpráva', 'nepřečtené zprávy', 'nepřečtených zpráv')} z kontaktního formuláře."})

    # Stálí zákazníci: telefon/e-mail s víc než jednou dokončenou zakázkou
    per_customer = Counter()
    for b in bookings:
        if b.get("status") == "completed":
            key = (b.get("customer_phone") or b.get("customer_email") or "").replace(" ", "").lower()
            if key:
                per_customer[key] += 1
    repeat = sum(1 for c in per_customer.values() if c > 1)

    return {
        "period": period,
        "range": {"from": start.isoformat() if start else None, "to": end.isoformat()},
        "kpis": cur,
        "previous": prev,
        "deltas": deltas,
        "monthly": _monthly(bookings, today),
        "services": services,
        "sources": sources,
        "status_counts": {s: status_counts.get(s, 0) for s in ("pending", "confirmed", "completed", "cancelled")},
        "pending_count": len(pending),
        "agenda": agenda,
        "alerts": alerts,
        "customers": {"with_completed": len(per_customer), "repeat": repeat,
                      "repeat_rate": _pct(repeat, len(per_customer))},
    }
