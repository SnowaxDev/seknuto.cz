"""Bezpečnostní opravy z auditu 26. 11. 2026: admin heslo, rate-limit IP,
poukazy, Google OAuth, vypnutá dokumentace API."""
import os

import pytest
from starlette.requests import Request

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import server  # noqa: E402
from fakedb import FakeDb  # noqa: E402


@pytest.fixture
def client(monkeypatch):
    from fastapi.testclient import TestClient
    monkeypatch.setattr(server, "db", FakeDb())
    server.limiter.reset()
    return TestClient(server.app)


def _req(headers):
    scope = {"type": "http", "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
             "client": ("10.0.0.1", 1234)}
    return Request(scope)


# ─── admin heslo ─────────────────────────────────────────────────────────────

def test_no_default_admin_password_in_code():
    src = open(server.__file__, encoding="utf-8").read()
    assert "SeknuTo2025!" not in src


def test_login_disabled_without_env_password(client, monkeypatch):
    monkeypatch.setattr(server, "ADMIN_PASSWORD", "")
    assert client.post("/api/admin/login", json={"password": ""}).status_code == 503


def test_login_wrong_and_right_password(client, monkeypatch):
    monkeypatch.setattr(server, "ADMIN_PASSWORD", "spravne-heslo")
    assert client.post("/api/admin/login", json={"password": "spatne"}).status_code == 401
    r = client.post("/api/admin/login", json={"password": "spravne-heslo"})
    assert r.status_code == 200 and r.json()["token"]


# ─── rate limit nejde obejít podvrženou X-Forwarded-For ─────────────────────

def test_rate_limit_key_prefers_cloudflare_ip():
    req = _req({"CF-Connecting-IP": "1.2.3.4", "X-Forwarded-For": "6.6.6.6"})
    assert server._client_ip(req) == "1.2.3.4"


def test_rate_limit_key_falls_back_to_socket_ip():
    assert server._client_ip(_req({})) == "10.0.0.1"


def test_public_forms_are_rate_limited():
    limited = {name.rsplit(".", 1)[-1] for name in server.limiter._route_limits}
    assert {"create_booking", "submit_contact_form", "subscribe_email", "admin_login"} <= limited


# ─── poukazy, Google, dokumentace ────────────────────────────────────────────

@pytest.mark.parametrize("method,path", [
    ("post", "/api/vouchers/ABC/redeem?booking_id=x"),
    ("get", "/api/vouchers/stats/overview"),
    ("get", "/api/auth/google/login"),
])
def test_endpoints_require_admin(client, method, path):
    assert getattr(client, method)(path).status_code == 401


def test_google_callback_rejects_missing_state(client):
    assert client.get("/api/auth/google/callback?code=abc").status_code == 400


def test_google_callback_rejects_unknown_state(client):
    assert client.get("/api/auth/google/callback?code=abc&state=podvrh").status_code == 400


def test_google_callback_state_is_single_use_and_expires(client):
    import asyncio
    old = {"state": "stary", "created_at": "2020-01-01T00:00:00+00:00"}
    asyncio.run(server.db.google_oauth_states.insert_one(old))
    assert client.get("/api/auth/google/callback?code=abc&state=stary").status_code == 400
    assert asyncio.run(server.db.google_oauth_states.find_one({"state": "stary"})) is None


def test_api_docs_disabled_by_default(client):
    for path in ("/docs", "/redoc", "/openapi.json"):
        assert client.get(path).status_code == 404
