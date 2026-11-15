"""Booking PII (name, phone, e-mail, address, notes) must never be readable
without an admin token. Creating a booking stays public."""
import asyncio
import os

import pytest

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import server  # noqa: E402
from fakedb import FakeDb  # noqa: E402


@pytest.fixture
def fake_db(monkeypatch):
    db = FakeDb()
    monkeypatch.setattr(server, "db", db)
    return db


@pytest.fixture
def client(fake_db):
    from fastapi.testclient import TestClient
    # Bez `with`: nespouští startup hook (ten vytváří indexy v Mongu)
    return TestClient(server.app)

BOOKING_ID = "11111111-2222-3333-4444-555555555555"
PII = {
    "id": BOOKING_ID,
    "service": "mowing",
    "property_size": 100,
    "condition": "normal",
    "estimated_price": 1500,
    "preferred_date": "2026-05-01",
    "preferred_time": "10:00",
    "customer_name": "Jan Tajný",
    "customer_phone": "+420777000111",
    "customer_email": "tajny@example.com",
    "property_address": "Tajná 1, Dvůr Králové",
    "notes": "klíč pod rohožkou",
    "status": "pending",
    "created_at": "2026-04-01T10:00:00+00:00",
}


@pytest.fixture
def seeded(fake_db):
    asyncio.run(fake_db.bookings.insert_one(dict(PII)))
    return fake_db


def _assert_no_pii(resp):
    assert resp.status_code in (401, 403, 404, 405), resp.text
    for value in ("Jan Tajný", "+420777000111", "tajny@example.com", "Tajná 1"):
        assert value not in resp.text


def test_public_booking_list_is_not_readable(client, seeded):
    _assert_no_pii(client.get("/api/bookings"))


def test_public_booking_detail_is_not_readable(client, seeded):
    _assert_no_pii(client.get(f"/api/bookings/{BOOKING_ID}"))


def test_admin_booking_list_requires_token(client, seeded):
    resp = client.get("/api/admin/bookings")
    assert resp.status_code == 401
    assert "tajny@example.com" not in resp.text


def test_admin_booking_list_rejects_unknown_token(client, seeded):
    resp = client.get("/api/admin/bookings", headers={"X-Admin-Token": "nope"})
    assert resp.status_code == 401


def test_admin_booking_list_works_with_valid_token(client, seeded):
    from datetime import datetime, timezone
    asyncio.run(seeded.admin_sessions.insert_one(
        {"token": "good", "created_at": datetime.now(timezone.utc).isoformat()}))
    resp = client.get("/api/admin/bookings", headers={"X-Admin-Token": "good"})
    assert resp.status_code == 200
    assert resp.json()["bookings"][0]["customer_email"] == "tajny@example.com"


def test_create_booking_route_stays_public():
    routes = {(r.path, m) for r in server.app.routes for m in getattr(r, "methods", ())}
    assert ("/api/bookings", "POST") in routes
