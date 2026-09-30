"""Volání geokodéru s cache v MongoDB (odděleno od čistých výpočtů v geo.py)."""
from __future__ import annotations

import asyncio
import logging
import os
from datetime import datetime, timezone
from typing import Optional

import httpx

from .geo import build_query, normalize_query, parse_mapycz, parse_nominatim, valid_point

logger = logging.getLogger(__name__)

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
MAPYCZ_URL = "https://api.mapy.cz/v1/geocode"
# Nominatim vyžaduje identifikaci aplikace a kontakt
USER_AGENT = "SeknuTo.cz-admin/1.0 (info@seknuto.cz)"


def provider() -> str:
    return "mapycz" if os.environ.get("MAPYCZ_API_KEY") else "nominatim"


def min_interval() -> float:
    # Pravidla Nominatimu: nejvýš 1 dotaz za sekundu
    return 0.0 if provider() == "mapycz" else 1.1


async def _ask(client: httpx.AsyncClient, q: str) -> Optional[dict]:
    if provider() == "mapycz":
        r = await client.get(MAPYCZ_URL, params={
            "query": q, "lang": "cs", "limit": 1, "apikey": os.environ["MAPYCZ_API_KEY"],
            "type": "regional.address,regional.street,regional.municipality,regional.municipality_part",
        })
        r.raise_for_status()
        return parse_mapycz(r.json())
    r = await client.get(NOMINATIM_URL, params={
        "q": q, "format": "json", "limit": 1, "countrycodes": "cz", "addressdetails": 1,
    }, headers={"User-Agent": USER_AGENT, "Accept-Language": "cs"})
    r.raise_for_status()
    return parse_nominatim(r.json())


async def geocode(db, client: httpx.AsyncClient, address: str) -> tuple[Optional[dict], bool]:
    """Vrátí (poloha | None, zda šel dotaz ven). Nenalezené adresy se taky cachují."""
    q = build_query(address)
    if not q:
        return None, False
    key = normalize_query(q)
    cached = await db.geocode_cache.find_one({"_id": key})
    if cached:
        return (cached.get("hit") if cached.get("found") else None), False
    hit = await _ask(client, q)
    if hit and not valid_point(hit["lat"], hit["lng"]):
        hit = None
    await db.geocode_cache.replace_one({"_id": key}, {
        "_id": key, "found": bool(hit), "hit": hit, "provider": provider(),
        "at": datetime.now(timezone.utc).isoformat(),
    }, upsert=True)
    return hit, True


async def fill_missing(db, max_items: int = 15, time_budget: float = 22.0) -> dict:
    """Doplní polohu objednávkám a klientům bez `geo`. Běží po dávkách, aby se
    vešel do limitu HTTP požadavku; frontend volá opakovaně, dokud zbývá."""
    todo = []
    async for b in db.bookings.find({"geo": {"$exists": False}, "property_address": {"$nin": [None, ""]}},
                                    {"_id": 0, "id": 1, "property_address": 1}).limit(max_items):
        todo.append(("bookings", b["id"], b["property_address"]))
    if len(todo) < max_items:
        async for c in db.clients.find({"geo": {"$exists": False}, "address": {"$nin": [None, ""]}},
                                       {"_id": 0, "id": 1, "address": 1}).limit(max_items - len(todo)):
            todo.append(("clients", c["id"], c["address"]))

    done = failed = 0
    loop = asyncio.get_event_loop()
    started = loop.time()
    async with httpx.AsyncClient(timeout=10) as client:
        for coll, _id, address in todo:
            if loop.time() - started > time_budget:
                break
            try:
                hit, external = await geocode(db, client, address)
            except Exception as e:  # síť, limit – zkusí se příště
                logger.warning(f"Geocoding failed for {coll}/{_id}: {e}")
                break
            now = datetime.now(timezone.utc).isoformat()
            if hit:
                geo = {**hit, "source": provider(), "q": address, "at": now}
                done += 1
            else:
                geo = {"failed": True, "q": address, "at": now}
                failed += 1
            await db[coll].update_one({"id": _id}, {"$set": {"geo": geo}})
            if external:
                await asyncio.sleep(min_interval())

    remaining = (await db.bookings.count_documents({"geo": {"$exists": False}, "property_address": {"$nin": [None, ""]}})
                 + await db.clients.count_documents({"geo": {"$exists": False}, "address": {"$nin": [None, ""]}}))
    return {"done": done, "failed": failed, "remaining": remaining, "provider": provider()}
