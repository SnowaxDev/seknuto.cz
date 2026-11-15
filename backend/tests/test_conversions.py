"""Testy offline konverzí (GA4 Measurement Protocol).

Databáze i HTTP jsou nahrazené – nic se neposílá do Googlu ani do MongoDB.
Spuštění:  MONGO_URL=mongodb://localhost DB_NAME=test pytest backend/tests
"""
import asyncio
import copy
import os

import pytest

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import server  # noqa: E402
from fastapi import HTTPException  # noqa: E402


# ─── falešná kolekce s tím, co konverze potřebují ────────────────────────────

def _get(doc, path):
    for part in path.split("."):
        if not isinstance(doc, dict) or part not in doc:
            return None
        doc = doc[part]
    return doc


def _set(doc, path, value):
    parts = path.split(".")
    for part in parts[:-1]:
        doc = doc.setdefault(part, {})
    doc[parts[-1]] = value


def _matches(doc, flt):
    for key, cond in flt.items():
        val = _get(doc, key)
        if isinstance(cond, dict) and "$nin" in cond:
            if val in cond["$nin"]:
                return False
        elif val != cond:
            return False
    return True


class FakeCollection:
    def __init__(self, docs):
        self.docs = [copy.deepcopy(d) for d in docs]

    async def find_one(self, flt, projection=None):
        for d in self.docs:
            if _matches(d, flt):
                return copy.deepcopy(d)
        return None

    async def update_one(self, flt, update):
        for d in self.docs:
            if _matches(d, flt):
                for k, v in update.get("$set", {}).items():
                    _set(d, k, v)
                return
        return

    async def find_one_and_update(self, flt, update, projection=None, return_document=None):
        for d in self.docs:
            if _matches(d, flt):
                for k, v in update.get("$set", {}).items():
                    _set(d, k, v)
                return copy.deepcopy(d)
        return None


class FakeDB:
    def __init__(self, bookings):
        self.bookings = FakeCollection(bookings)


class FakeResponse:
    def __init__(self, status_code):
        self.status_code = status_code


def make_http(status_code=204):
    calls = []

    class FakeClient:
        def __init__(self, *a, **kw):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def post(self, url, params=None, json=None):
            calls.append({"url": url, "params": params, "json": json})
            return FakeResponse(status_code)

    return FakeClient, calls


def booking(**attr):
    base = {
        "id": "b1", "service": "overgrown", "status": "pending", "final_price": None,
        "customer_name": "Jan Novák", "customer_email": "jan@email.cz", "customer_phone": "730588372",
    }
    if attr:
        base["attribution"] = attr
    return base


WITH_CLIENT = dict(ga_client_id="123456.789", ga_session_id="1790000000", consent_state="granted")


@pytest.fixture
def setup(monkeypatch):
    def _setup(doc, status_code=204, secret="tajne"):
        db = FakeDB([doc])
        client, calls = make_http(status_code)
        monkeypatch.setattr(server, "db", db)
        monkeypatch.setattr(server.httpx, "AsyncClient", client)
        monkeypatch.setattr(server, "GA4_MP_API_SECRET", secret)
        return db, calls
    return _setup


def run(coro):
    return asyncio.run(coro)


# ─── testy ───────────────────────────────────────────────────────────────────

def test_bez_client_id_se_nic_neposila(setup):
    db, calls = setup(booking())
    res = run(server.send_lead_conversion("b1", "qualify_lead"))
    assert res["status"] == "skipped" and res["reason"] == "no_client_id"
    assert calls == []


def test_chybejici_secret_je_videt_jako_chyba(setup):
    db, calls = setup(booking(**WITH_CLIENT), secret="")
    res = run(server.send_lead_conversion("b1", "qualify_lead"))
    assert res["status"] == "failed" and "GA4_MP_API_SECRET" in res["error"]
    assert calls == []


def test_uspesne_odeslani_a_obsah_udalosti(setup):
    db, calls = setup(booking(**WITH_CLIENT))
    res = run(server.send_lead_conversion("b1", "close_convert_lead", 12500))
    assert res["status"] == "sent" and res["value"] == 12500
    sent = calls[0]
    assert sent["params"]["measurement_id"] == server.GA4_MEASUREMENT_ID
    body = sent["json"]
    assert body["client_id"] == "123456.789"
    ev = body["events"][0]
    assert ev["name"] == "close_convert_lead"
    assert ev["params"]["value"] == 12500 and ev["params"]["currency"] == "CZK"
    assert ev["params"]["session_id"] == 1790000000
    assert body["consent"] == {"ad_user_data": "GRANTED", "ad_personalization": "GRANTED"}


def test_do_googlu_nejdou_osobni_udaje(setup):
    db, calls = setup(booking(**WITH_CLIENT))
    run(server.send_lead_conversion("b1", "qualify_lead"))
    blob = str(calls[0]["json"]).lower()
    for secret in ["jan", "novák", "jan@email.cz", "730588372"]:
        assert secret not in blob


def test_stejna_konverze_se_neposle_dvakrat(setup):
    db, calls = setup(booking(**WITH_CLIENT))
    first = run(server.send_lead_conversion("b1", "qualify_lead"))
    second = run(server.send_lead_conversion("b1", "qualify_lead"))
    assert first["status"] == "sent" and second["status"] == "sent"
    assert len(calls) == 1


def test_bez_souhlasu_jsou_reklamni_signaly_denied(setup):
    db, calls = setup(booking(ga_client_id="1.2", consent_state="partial"))
    run(server.send_lead_conversion("b1", "qualify_lead"))
    assert calls[0]["json"]["consent"] == {"ad_user_data": "DENIED", "ad_personalization": "DENIED"}


def test_chyba_http_jde_zopakovat(setup):
    db, calls = setup(booking(**WITH_CLIENT), status_code=500)
    res = run(server.send_lead_conversion("b1", "qualify_lead"))
    assert res["status"] == "failed" and res["error"] == "HTTP 500"
    # po selhání nesmí zůstat zámek – další pokus projde
    client, calls2 = make_http(204)
    server.httpx.AsyncClient = client
    res = run(server.send_lead_conversion("b1", "qualify_lead"))
    assert res["status"] == "sent" and len(calls2) == 1


def test_dokonceni_bez_ceny_neprojde(setup):
    db, calls = setup(booking(**WITH_CLIENT))
    with pytest.raises(HTTPException) as e:
        run(server.apply_booking_status("b1", "completed"))
    assert e.value.status_code == 400 and "cenu" in e.value.detail
    assert calls == []


def test_dokonceni_s_cenou_ulozi_cenu_a_posle_hodnotu(setup):
    db, calls = setup(booking(**WITH_CLIENT))
    out = run(server.apply_booking_status("b1", "completed", "8900"))
    assert out["conversion"]["status"] == "sent"
    assert db.bookings.docs[0]["final_price"] == 8900
    assert db.bookings.docs[0]["status"] == "completed"
    assert calls[0]["json"]["events"][0]["params"]["value"] == 8900


def test_stavy_mapuji_na_spravne_udalosti(setup):
    for status, event in [("confirmed", "qualify_lead"), ("cancelled", "disqualify_lead")]:
        db, calls = setup(booking(**WITH_CLIENT))
        run(server.apply_booking_status("b1", status))
        assert calls[0]["json"]["events"][0]["name"] == event


def test_ceka_konverzi_neposila(setup):
    db, calls = setup(booking(**WITH_CLIENT))
    out = run(server.apply_booking_status("b1", "pending"))
    assert out["conversion"] is None and calls == []


def test_atribuce_zahodi_neplatne_hodnoty():
    a = server.LeadAttribution(ga_client_id="GA1.1.123.456", ga_session_id="abc", gclid="  x" * 400, utm_source="  ")
    assert a.ga_client_id is None          # musí to být už převedené "123.456"
    assert a.ga_session_id is None
    assert len(a.gclid) <= 500
    assert a.utm_source is None
