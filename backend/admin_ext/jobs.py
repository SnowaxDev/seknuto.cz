"""Evidence práce na zakázce: termín, odpracované hodiny, počet lidí, náklady.

Na objednávce (kolekce bookings) přibývají pole:
  scheduled_date  "YYYY-MM-DD" – kdy se na zakázce pracuje / má pracovat
  scheduled_time  volný text, např. "8:00"
  work_logs       [{id, date, hours, workers, note, created_at}]
                  hours = délka práce na místě, workers = kolik lidí
                  → člověkohodiny = hours × workers
  costs           [{id, label, amount, category, created_at}]
                  materiál, skládka, PHM… v Kč
  completed_at    ISO čas, kdy zakázka přešla do stavu „completed"
"""
from __future__ import annotations

import uuid
from datetime import date, datetime, timezone
from typing import Iterable, Optional

COST_CATEGORIES = {
    "material": "Materiál",
    "dump": "Skládka / odvoz",
    "fuel": "PHM a doprava",
    "rental": "Půjčovna techniky",
    "subcontract": "Subdodávka",
    "other": "Ostatní",
}

MAX_HOURS = 24
MAX_WORKERS = 20
MAX_COST = 10_000_000


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def parse_day(value) -> Optional[str]:
    """Vrátí platné datum 'YYYY-MM-DD', jinak None."""
    if not value:
        return None
    try:
        return date.fromisoformat(str(value)[:10]).isoformat()
    except ValueError:
        return None


def make_work_log(data: dict) -> dict:
    """Validuje a sestaví záznam práce. Vyhazuje ValueError s českou zprávou."""
    day = parse_day(data.get("date"))
    if not day:
        raise ValueError("Zadejte datum práce.")
    try:
        hours = round(float(str(data.get("hours", "")).replace(",", ".")), 2)
    except ValueError:
        raise ValueError("Hodiny musí být číslo.")
    if not 0 < hours <= MAX_HOURS:
        raise ValueError(f"Hodiny musí být mezi 0 a {MAX_HOURS}.")
    try:
        raw = data.get("workers")
        workers = 1 if raw in (None, "") else int(raw)
    except (TypeError, ValueError):
        raise ValueError("Počet lidí musí být celé číslo.")
    if not 1 <= workers <= MAX_WORKERS:
        raise ValueError(f"Počet lidí musí být 1–{MAX_WORKERS}.")
    return {
        "id": str(uuid.uuid4()),
        "date": day,
        "hours": hours,
        "workers": workers,
        "note": str(data.get("note") or "").strip()[:500],
        "created_at": _now_iso(),
    }


def make_cost(data: dict) -> dict:
    label = str(data.get("label") or "").strip()[:120]
    category = data.get("category") or "other"
    if category not in COST_CATEGORIES:
        category = "other"
    try:
        amount = int(round(float(str(data.get("amount", "")).replace(",", ".").replace(" ", ""))))
    except ValueError:
        raise ValueError("Částka musí být číslo v Kč.")
    if not 0 < amount <= MAX_COST:
        raise ValueError("Částka musí být kladná.")
    return {
        "id": str(uuid.uuid4()),
        "label": label or COST_CATEGORIES[category],
        "amount": amount,
        "category": category,
        "created_at": _now_iso(),
    }


def revenue_of(booking: dict) -> int:
    """Tržba zakázky: skutečná cena, u dokončené případně odhad."""
    if booking.get("final_price"):
        return int(booking["final_price"])
    if booking.get("status") == "completed":
        return int(booking.get("estimated_price") or 0)
    return 0


def job_metrics(booking: dict) -> dict:
    logs = booking.get("work_logs") or []
    costs = booking.get("costs") or []
    hours = sum(float(l.get("hours") or 0) for l in logs)
    man_hours = sum(float(l.get("hours") or 0) * int(l.get("workers") or 1) for l in logs)
    cost_total = sum(int(c.get("amount") or 0) for c in costs)
    revenue = revenue_of(booking)
    profit = revenue - cost_total
    return {
        "hours": round(hours, 2),
        "man_hours": round(man_hours, 2),
        "workers_max": max((int(l.get("workers") or 1) for l in logs), default=0),
        "days": len({l.get("date") for l in logs if l.get("date")}),
        "costs_total": cost_total,
        "revenue": revenue,
        "profit": profit,
        # Kč na člověkohodinu – hlavní číslo, jestli se zakázka vyplatila
        "revenue_per_man_hour": round(revenue / man_hours) if man_hours else None,
        "profit_per_man_hour": round(profit / man_hours) if man_hours else None,
    }


def job_day(booking: dict) -> Optional[str]:
    """Den, ke kterému zakázku počítáme (tržby v přehledu).

    Poslední den práce > plánovaný termín > dokončení > vytvoření poptávky.
    """
    logs = [l.get("date") for l in booking.get("work_logs") or [] if l.get("date")]
    if logs:
        return max(logs)
    keys = ["scheduled_date", "completed_at"]
    # Starší dokončené zakázky nemají completed_at – stav se měnil při
    # poslední úpravě, takže updated_at je lepší odhad než datum poptávky
    if booking.get("status") == "completed":
        keys.append("updated_at")
    keys.append("created_at")
    for key in keys:
        day = parse_day(booking.get(key))
        if day:
            return day
    return None


def with_metrics(bookings: Iterable[dict]) -> list:
    return [{**b, "metrics": job_metrics(b)} for b in bookings]
