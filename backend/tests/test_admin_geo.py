"""Mapa: geokódování (bez sítě) a statistiky podle obcí."""
import asyncio

import httpx
import pytest

from admin_ext import geo, geocoder
from admin_ext.jobs import revenue_of


def test_vzdalenost_dvur_kralove_hradec():
    km = geo.distance_from_home(50.2092, 15.8328)  # Hradec Králové
    assert 23 < km < 27


def test_dotaz_a_klic_cache():
    assert geo.build_query("Husova 12, Dvůr Králové") == "Husova 12, Dvůr Králové, Česko"
    assert geo.build_query("12") is None
    assert geo.normalize_query("Husova 12,  Dvůr Králové!") == "husova 12, dvur kralove"


def test_obec_z_adresy():
    assert geo.city_from_address("Husova 12, 544 01 Dvůr Králové nad Labem") == "Dvůr Králové nad Labem"
    assert geo.city_from_address("Kocbeře 15") == "Kocbeře"
    assert geo.city_from_address("Horská 5, Trutnov, Česko") == "Trutnov"


def test_parsovani_odpovedi():
    n = geo.parse_nominatim([{"lat": "50.43", "lon": "15.81", "address": {"town": "Dvůr Králové nad Labem"}}])
    assert n == {"lat": 50.43, "lng": 15.81, "city": "Dvůr Králové nad Labem"}
    m = geo.parse_mapycz({"items": [{"position": {"lat": 50.5, "lon": 15.9},
                                     "regionalStructure": [{"type": "regional.municipality", "name": "Trutnov"}]}]})
    assert m == {"lat": 50.5, "lng": 15.9, "city": "Trutnov"}
    assert geo.parse_nominatim([]) is None
    assert not geo.valid_point(15.8, 50.4)  # přehozené souřadnice


def test_statistiky_podle_obci():
    bookings = [
        {"id": "1", "status": "completed", "final_price": 4000, "geo": {"lat": 50.43, "lng": 15.81, "city": "Dvůr Králové"}},
        {"id": "2", "status": "completed", "final_price": 6000, "geo": {"lat": 50.56, "lng": 15.91, "city": "Trutnov"}},
        {"id": "3", "status": "cancelled", "geo": {"lat": 50.56, "lng": 15.91, "city": "Trutnov"}},
        {"id": "4", "status": "pending", "geo": {"lat": 50.43, "lng": 15.81, "city": "Dvůr Králové"}},
        {"id": "5", "status": "pending"},  # bez polohy se nepočítá
    ]
    clients = [{"id": "c", "geo": {"lat": 50.43, "lng": 15.81, "city": "Dvůr Králové"}}]
    points = geo.map_points(bookings, clients, revenue_of)
    assert len(points) == 5 and {p["kind"] for p in points} == {"job", "lead", "cancelled", "client"}
    out = geo.city_stats(points)
    tr = next(c for c in out["cities"] if c["city"] == "Trutnov")
    assert tr["leads"] == 2 and tr["win_rate"] == 50.0 and tr["share_revenue"] == 60.0
    assert out["summary"]["top_revenue_city"] == "Trutnov"
    assert out["summary"]["farthest_job"]["city"] == "Trutnov"


class FakeColl:
    def __init__(self, docs=None):
        self.docs = {d.get("_id") or d.get("id"): d for d in (docs or [])}

    async def find_one(self, flt, proj=None):
        return self.docs.get(flt.get("_id") or flt.get("id"))

    async def replace_one(self, flt, doc, upsert=False):
        self.docs[flt["_id"]] = doc


class FakeDb:
    def __init__(self):
        self.geocode_cache = FakeColl()


def test_geokoder_cachuje_i_nenalezene(monkeypatch):
    monkeypatch.delenv("MAPYCZ_API_KEY", raising=False)
    calls = []

    def handler(request):
        calls.append(str(request.url))
        assert request.headers["User-Agent"].startswith("SeknuTo.cz")
        if "Husova" in str(request.url):
            return httpx.Response(200, json=[{"lat": "50.43", "lon": "15.81", "address": {"town": "Dvůr Králové"}}])
        return httpx.Response(200, json=[])

    db = FakeDb()

    async def go():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            hit, ext = await geocode_twice(db, client, "Husova 12, Dvůr Králové")
            miss, _ = await geocode_twice(db, client, "Neexistující 99, Nikde")
            return hit, ext, miss

    async def geocode_twice(db, client, a):
        first = await geocoder.geocode(db, client, a)
        second = await geocoder.geocode(db, client, a)
        assert second[1] is False  # podruhé z cache
        return first

    hit, ext, miss = asyncio.run(go())
    assert hit["city"] == "Dvůr Králové" and ext is True
    assert miss is None
    assert len(calls) == 2  # každá adresa jen jednou


def test_mapycz_s_klicem(monkeypatch):
    monkeypatch.setenv("MAPYCZ_API_KEY", "k")
    assert geocoder.provider() == "mapycz" and geocoder.min_interval() == 0.0
    monkeypatch.delenv("MAPYCZ_API_KEY")
    assert geocoder.provider() == "nominatim" and geocoder.min_interval() >= 1.0


@pytest.mark.parametrize("addr", ["", "   ", "12", "č.p. 5"])
def test_kratke_adresy_se_neposilaji(addr):
    assert geo.build_query(addr) is None
