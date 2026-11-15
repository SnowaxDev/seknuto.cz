"""Volání geokodéru s cache v MongoDB (odděleno od čistých výpočtů v geo.py)."""
from __future__ import annotations

import asyncio
import contextlib
import logging
import os
from datetime import datetime, timezone
from typing import Optional

import httpx

from .geo import build_query, city_from_address, normalize_query, parse_mapycz, parse_nominatim, valid_point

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


# Verze pravidel hledání – adresy nenalezené starší verzí se zkusí znovu
GEO_VERSION = 2

# Co se na mapu dohledává: kolekce → pole s adresou
SOURCES = [
    ("bookings", "property_address", {}),
    ("clients", "address", {}),
    ("gallery_projects", "location", {"published": True}),
]


def pending_filter(field: str, extra: dict) -> dict:
    """Bez polohy, nebo nenalezené starší verzí hledání (zkusí se znovu se zálohou podle obce)."""
    return {**extra, field: {"$nin": [None, ""]},
            "$or": [{"geo": {"$exists": False}}, {"geo.failed": True, "geo.v": {"$ne": GEO_VERSION}}]}


async def geocode_with_fallback(db, client, address: str) -> tuple[Optional[dict], int, bool]:
    """Nejdřív celá adresa, pak jen obec. Vrací (poloha, počet dotazů ven, jen_obec)."""
    hit, ext = await geocode(db, client, address)
    calls = int(ext)
    if hit:
        return hit, calls, False
    city = city_from_address(address)
    if city and normalize_query(city) != normalize_query(address):
        if calls:
            await asyncio.sleep(min_interval())
        hit, ext2 = await geocode(db, client, city)
        calls += int(ext2)
        if hit:
            return {**hit, "city": hit.get("city") or city}, calls, True
    return None, calls, False


async def count_pending(db) -> int:
    total = 0
    for coll, field, extra in SOURCES:
        total += await db[coll].count_documents(pending_filter(field, extra))
    return total


async def fill_missing(db, max_items: int = 15, time_budget: float = 22.0, http_client=None) -> dict:
    """Doplní polohu objednávkám, klientům a realizacím z galerie. Běží po
    dávkách, aby se vešel do limitu HTTP požadavku; volá se opakovaně
    (tlačítko v adminu i automatické doplňování na pozadí)."""
    todo = []
    for coll, field, extra in SOURCES:
        if len(todo) >= max_items:
            break
        async for d in db[coll].find(pending_filter(field, extra), {"_id": 0, "id": 1, field: 1}).limit(max_items - len(todo)):
            if d.get("id") and d.get(field):
                todo.append((coll, d["id"], d[field]))

    done = approx = failed = 0
    loop = asyncio.get_event_loop()
    started = loop.time()
    ctx = contextlib.nullcontext(http_client) if http_client else httpx.AsyncClient(timeout=10)
    async with ctx as client:
        for coll, _id, address in todo:
            if loop.time() - started > time_budget:
                break
            try:
                hit, calls, only_city = await geocode_with_fallback(db, client, address)
            except Exception as e:  # síť, limit – zkusí se příště
                logger.warning(f"Geocoding failed for {coll}/{_id}: {e}")
                break
            now = datetime.now(timezone.utc).isoformat()
            if hit:
                geo = {**hit, "source": provider(), "q": address, "at": now, "v": GEO_VERSION}
                if only_city:
                    geo["approx"] = True  # jen střed obce – přesné místo jde doladit ručně
                    approx += 1
                done += 1
            else:
                geo = {"failed": True, "q": address, "at": now, "v": GEO_VERSION}
                failed += 1
            await db[coll].update_one({"id": _id}, {"$set": {"geo": geo}})
            if calls:
                await asyncio.sleep(min_interval())

    return {"done": done, "approx": approx, "failed": failed, "remaining": await count_pending(db), "provider": provider()}


async def backfill_loop(db, sync_clients=None, first_delay: float = 45.0, period_hours: float = 6.0):
    """Na pozadí: z historie objednávek doplní klienty a polohy na mapě.

    Běží po startu serveru a pak pravidelně, takže se na mapu dostanou i nové
    objednávky bez klikání. Chyby jen loguje – nikdy neshodí server."""
    await asyncio.sleep(first_delay)
    while True:
        try:
            if sync_clients:
                res = await sync_clients()
                logger.info(f"Backfill: klienti z historie – nově {res.get('created', 0)}")
            for _ in range(200):  # strop proti nekonečné smyčce
                res = await fill_missing(db, max_items=25, time_budget=45.0)
                if not res["remaining"] or (res["done"] + res["failed"]) == 0:
                    break
            logger.info(f"Backfill: polohy doplněny, zbývá {res['remaining']}")
        except Exception as e:
            logger.warning(f"Backfill selhal (zkusí se znovu později): {e}")
        await asyncio.sleep(period_hours * 3600)
