"""Mapa zákazníků a realizací: geokódování adres a statistiky podle obcí.

Geokodér:
  - výchozí Nominatim (OpenStreetMap) – zdarma, max. 1 dotaz za sekundu,
  - Mapy.cz, pokud je nastavený MAPYCZ_API_KEY (lépe zná české adresy).
Odesílá se jen text adresy, nikdy jméno ani kontakt.

Poloha se ukládá přímo k objednávce / klientovi do pole `geo`:
  {lat, lng, city, source: "nominatim" | "mapycz" | "manual", q, at}
Výsledky dotazů se navíc cachují v kolekci geocode_cache, takže stejná
adresa se neposílá dvakrát.
"""
from __future__ import annotations

import math
import re
import unicodedata
from collections import defaultdict
from typing import Optional

HOME = {"lat": 50.4318, "lng": 15.8142, "name": "Dvůr Králové nad Labem"}
SERVICE_RADIUS_KM = 50


def haversine_km(lat1, lng1, lat2, lng2) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def distance_from_home(lat, lng) -> float:
    return round(haversine_km(HOME["lat"], HOME["lng"], lat, lng), 1)


def normalize_query(address: str) -> str:
    """Klíč cache: bez diakritiky, malá písmena, jednotné mezery."""
    s = unicodedata.normalize("NFKD", address or "")
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"[^\w\s,]", " ", s)
    return re.sub(r"\s+", " ", s).strip(" ,")


def build_query(address: str) -> Optional[str]:
    """Adresa pro geokodér. Příliš krátkou (např. jen „u lesa") nepošleme."""
    a = re.sub(r"\s+", " ", (address or "")).strip()
    if len(a) < 4 or not re.search(r"[A-Za-zÀ-ž]{3,}", a):
        return None
    if not re.search(r"\b(česk|czech|cz)\b", a, re.I):
        a = f"{a}, Česko"
    return a


def parse_nominatim(data) -> Optional[dict]:
    if not isinstance(data, list) or not data:
        return None
    hit = data[0]
    try:
        lat, lng = float(hit["lat"]), float(hit["lon"])
    except (KeyError, TypeError, ValueError):
        return None
    addr = hit.get("address") or {}
    city = (addr.get("city") or addr.get("town") or addr.get("village")
            or addr.get("municipality") or addr.get("hamlet") or "")
    return {"lat": lat, "lng": lng, "city": city}


def parse_mapycz(data) -> Optional[dict]:
    items = (data or {}).get("items") if isinstance(data, dict) else None
    if not items:
        return None
    hit = items[0]
    pos = hit.get("position") or {}
    try:
        lat, lng = float(pos["lat"]), float(pos["lon"])
    except (KeyError, TypeError, ValueError):
        return None
    city = ""
    for reg in hit.get("regionalStructure") or []:
        if reg.get("type") == "regional.municipality":
            city = reg.get("name") or ""
            break
    return {"lat": lat, "lng": lng, "city": city or hit.get("location", "")}


def valid_point(lat, lng) -> bool:
    try:
        lat, lng = float(lat), float(lng)
    except (TypeError, ValueError):
        return False
    # Česko s rezervou – chrání před přehozenými souřadnicemi
    return 48.0 <= lat <= 51.5 and 11.5 <= lng <= 19.5


def city_from_address(address: str) -> str:
    """Obec z textu adresy, když ji geokodér nevrátí: poslední část za čárkou."""
    parts = [p.strip() for p in (address or "").split(",") if p.strip()]
    if not parts:
        return ""
    last = re.sub(r"^\d{3}\s?\d{2}\s*", "", parts[-1]).strip()
    if last.lower() in ("česko", "česká republika", "cz"):
        last = parts[-2] if len(parts) > 1 else ""
    return re.sub(r"\s+\d+[a-z]?$", "", last).strip()


def map_points(bookings: list, clients: list, revenue_of, gallery: Optional[list] = None) -> list:
    points = []
    for b in bookings:
        g = b.get("geo") or {}
        if not valid_point(g.get("lat"), g.get("lng")):
            continue
        status = b.get("status") or "pending"
        points.append({
            "id": b.get("id"), "type": "booking",
            "kind": "job" if status == "completed" else ("cancelled" if status == "cancelled" else "lead"),
            "status": status, "lat": g["lat"], "lng": g["lng"],
            "city": g.get("city") or city_from_address(b.get("property_address")),
            "name": b.get("customer_name") or "", "address": b.get("property_address") or "",
            "service": b.get("service"), "revenue": revenue_of(b),
            "date": (b.get("created_at") or "")[:10], "source": g.get("source"), "approx": bool(g.get("approx")),
            "km": distance_from_home(g["lat"], g["lng"]),
        })
    for c in clients:
        g = c.get("geo") or {}
        if not valid_point(g.get("lat"), g.get("lng")):
            continue
        points.append({
            "id": c.get("id"), "type": "client", "kind": "client", "lat": g["lat"], "lng": g["lng"],
            "city": g.get("city") or city_from_address(c.get("address")),
            "name": c.get("name") or "", "address": c.get("address") or "", "source": g.get("source"),
            "approx": bool(g.get("approx")),
            "km": distance_from_home(g["lat"], g["lng"]),
        })
    # Realizace z galerie (obec v poli location) – na mapě jako realizace,
    # do statistik obcí se nepočítají (mohou být i mezi objednávkami)
    for p in gallery or []:
        g = p.get("geo") or {}
        if not valid_point(g.get("lat"), g.get("lng")):
            continue
        points.append({
            "id": p.get("id"), "type": "gallery", "kind": "job", "lat": g["lat"], "lng": g["lng"],
            "city": g.get("city") or p.get("location") or "", "name": p.get("title") or "",
            "address": p.get("location") or "", "service_label": p.get("category") or "",
            "slug": p.get("slug"), "source": g.get("source"), "approx": bool(g.get("approx")),
            "km": distance_from_home(g["lat"], g["lng"]),
        })
    return points


def city_stats(points: list) -> dict:
    """Statistiky podle obcí z bodů zakázek (klienti se nepočítají dvakrát)."""
    rows = defaultdict(lambda: {"leads": 0, "jobs": 0, "cancelled": 0, "revenue": 0, "km": [], "lat": [], "lng": []})
    for p in points:
        if p["type"] != "booking":
            continue
        city = p.get("city") or "Neznámá obec"
        r = rows[city]
        r["leads"] += 1
        if p["kind"] == "job":
            r["jobs"] += 1
            r["revenue"] += p.get("revenue") or 0
        if p["kind"] == "cancelled":
            r["cancelled"] += 1
        r["km"].append(p["km"])
        r["lat"].append(p["lat"])
        r["lng"].append(p["lng"])
    total_leads = sum(r["leads"] for r in rows.values())
    total_rev = sum(r["revenue"] for r in rows.values())
    out = []
    for city, r in rows.items():
        decided = r["jobs"] + r["cancelled"]
        out.append({
            "city": city, "leads": r["leads"], "jobs": r["jobs"], "revenue": r["revenue"],
            "share_leads": round(100 * r["leads"] / total_leads, 1) if total_leads else 0,
            "share_revenue": round(100 * r["revenue"] / total_rev, 1) if total_rev else 0,
            "win_rate": round(100 * r["jobs"] / decided, 1) if decided else None,
            "avg_order": round(r["revenue"] / r["jobs"]) if r["jobs"] else None,
            "km": round(sum(r["km"]) / len(r["km"]), 1),
            "lat": sum(r["lat"]) / len(r["lat"]), "lng": sum(r["lng"]) / len(r["lng"]),
        })
    out.sort(key=lambda x: (x["leads"], x["revenue"]), reverse=True)

    jobs = [p for p in points if p["type"] == "booking" and p["kind"] == "job"]
    kms = [p["km"] for p in jobs]
    top_rev = max(out, key=lambda x: x["revenue"], default=None)
    farthest = max(jobs, key=lambda p: p["km"], default=None)
    return {
        "cities": out,
        "summary": {
            "cities": len(out),
            "jobs": len(jobs),
            "avg_km": round(sum(kms) / len(kms), 1) if kms else None,
            "within_10km_pct": round(100 * sum(1 for k in kms if k <= 10) / len(kms), 1) if kms else None,
            "outside_radius": sum(1 for p in points if p["type"] == "booking" and p["km"] > SERVICE_RADIUS_KM),
            "top_revenue_city": top_rev["city"] if top_rev and top_rev["revenue"] else None,
            "farthest_job": {"city": farthest["city"], "km": farthest["km"]} if farthest else None,
        },
    }
