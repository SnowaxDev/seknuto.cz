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


# ─── Doplnění mapy z historie ────────────────────────────────────────────────

def test_doplneni_z_historie_vcetne_zalohy_podle_obce_a_galerie(monkeypatch):
    from fakedb import FakeDb
    monkeypatch.delenv("MAPYCZ_API_KEY", raising=False)
    monkeypatch.setattr(geocoder, "min_interval", lambda: 0)
    known = {
        "Husova": {"lat": "50.43", "lon": "15.81", "address": {"town": "Dvůr Králové nad Labem"}},
        "Kocbeře": {"lat": "50.45", "lon": "15.86", "address": {"village": "Kocbeře"}},
        "Trutnov": {"lat": "50.56", "lon": "15.91", "address": {"town": "Trutnov"}},
    }

    def handler(request):
        q = request.url.params["q"]
        if "rybníka" in q:  # celá adresa se nenajde, obec ano
            return httpx.Response(200, json=[])
        for key, hit in known.items():
            if key in q:
                return httpx.Response(200, json=[hit])
        return httpx.Response(200, json=[])

    db = FakeDb(
        bookings=[
            {"id": "b1", "property_address": "Husova 12, Dvůr Králové"},
            {"id": "b2", "property_address": "u rybníka, Kocbeře"},
            {"id": "b3", "property_address": "Neznámá 1, Nikde"},
            {"id": "b4", "property_address": ""},
            # nenalezeno starší verzí hledání → zkusí se znovu
            {"id": "b5", "property_address": "Horská 5, Trutnov", "geo": {"failed": True}},
        ],
        clients=[{"id": "c1", "address": "Husova 12, Dvůr Králové"}],
        gallery_projects=[{"id": "g1", "location": "Trutnov", "published": True},
                          {"id": "g2", "location": "Trutnov", "published": False}],
    )

    async def go():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
            return await geocoder.fill_missing(db, max_items=50, http_client=client)

    out = asyncio.run(go())
    geo_of = {d["id"]: d.get("geo") for coll in ("bookings", "clients", "gallery_projects") for d in db[coll].docs}
    assert geo_of["b1"]["city"] == "Dvůr Králové nad Labem" and not geo_of["b1"].get("approx")
    assert geo_of["b2"]["approx"] is True and geo_of["b2"]["city"] == "Kocbeře"
    assert geo_of["b3"]["failed"] is True
    assert geo_of["b4"] is None  # prázdná adresa se nehledá
    assert geo_of["b5"]["city"] == "Trutnov"
    assert geo_of["c1"]["lat"] == 50.43 and geo_of["g1"]["city"] == "Trutnov"
    assert geo_of["g2"] is None  # nezveřejněné realizace ne
    assert out["remaining"] == 0 and out["approx"] == 1 and out["failed"] == 1

    # Druhý běh už nic nehledá (nenalezené s aktuální verzí se neopakují)
    again = asyncio.run(go())
    assert again["done"] == 0 and again["failed"] == 0

    pts = geo.map_points(db.bookings.docs, db.clients.docs, revenue_of,
                         [p for p in db.gallery_projects.docs if p.get("published")])
    assert any(p["type"] == "gallery" and p["kind"] == "job" for p in pts)
    assert any(p.get("approx") for p in pts)
    # Galerie se do statistik obcí nepočítá
    assert all(c["leads"] >= 1 for c in geo.city_stats(pts)["cities"])


def test_proces_na_pozadi_doplni_klienty_i_polohy(monkeypatch):
    calls = {"sync": 0, "fill": 0}

    async def sync():
        calls["sync"] += 1
        return {"created": 2}

    async def fake_fill(db, **kw):
        calls["fill"] += 1
        return {"done": 1, "failed": 0, "remaining": 0 if calls["fill"] >= 2 else 5}

    monkeypatch.setattr(geocoder, "fill_missing", fake_fill)

    async def go():
        task = asyncio.create_task(geocoder.backfill_loop(object(), sync, first_delay=0, period_hours=1))
        await asyncio.sleep(0.05)
        task.cancel()

    asyncio.run(go())
    assert calls == {"sync": 1, "fill": 2}  # dávky běží, dokud něco zbývá
