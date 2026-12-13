"""Poptávky se nesmí ztrácet: kupóny, upozornění majitele (e-mail s opakováním
+ ntfy push), e-maily mimo request, idempotence a nepovinný e-mail."""
import asyncio
import logging
import os

import pytest

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import server  # noqa: E402
from fakedb import FakeDb  # noqa: E402


# ─── pomocníci ───────────────────────────────────────────────────────────────

class FakeResend:
    """Náhrada knihovny resend – zaznamenává odeslané e-maily a kontakty."""

    def __init__(self, fail_times=0):
        self.sent, self.contacts, self.fail_times = [], [], fail_times
        outer = self

        class Emails:
            @staticmethod
            def send(params):
                if outer.fail_times > 0:
                    outer.fail_times -= 1
                    raise RuntimeError("Resend nedostupný")
                outer.sent.append(params)
                return {"id": "x"}

        class Contacts:
            @staticmethod
            def create(params):
                outer.contacts.append(params)
                return {"id": "c"}

        self.Emails, self.Contacts = Emails, Contacts

    def to(self, addr):
        return [m for m in self.sent if addr in m["to"]]


def make_http(posts, fail=False):
    class FakeResp:
        status_code = 200

    class FakeClient:
        def __init__(self, *a, **kw):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *a):
            return False

        async def post(self, url, content=None, headers=None, **kw):
            if fail:
                raise RuntimeError("ntfy nedostupné")
            posts.append({"url": url, "content": content, "headers": headers or {}})
            return FakeResp()

    return FakeClient


OWNER = "majitel@seknuto.cz"


@pytest.fixture
def env(monkeypatch):
    db = FakeDb()
    rs = FakeResend()
    posts = []
    monkeypatch.setattr(server, "db", db)
    monkeypatch.setattr(server, "resend", rs)
    monkeypatch.setattr(server, "RESEND_API_KEY", "re_test")
    monkeypatch.setattr(server, "ADMIN_EMAIL", OWNER)
    monkeypatch.setattr(server, "OWNER_EMAIL_BACKOFF", (0, 0, 0))
    monkeypatch.setattr(server.httpx, "AsyncClient", make_http(posts))
    monkeypatch.delenv("NTFY_TOPIC", raising=False)
    monkeypatch.delenv("NTFY_URL", raising=False)

    async def no_calendar(booking):
        return None
    monkeypatch.setattr(server, "add_booking_to_google_calendar", no_calendar)
    server.limiter.reset()
    from fastapi.testclient import TestClient
    return {"db": db, "resend": rs, "posts": posts, "client": TestClient(server.app)}


def booking_payload(**over):
    base = {
        "service": "lawn_mowing",
        "property_size": 100,
        "preferred_date": "2026-05-01",
        "customer_name": "Jan Novák",
        "customer_phone": "+420 777 000 111",
        "customer_email": "jan@example.com",
        "property_address": "Zahradní 5, 544 01 Dvůr Králové nad Labem",
    }
    base.update(over)
    return base


def contact_payload(**over):
    base = {"name": "Eva Dvořáková", "email": "eva@example.com", "phone": "603 123 456",
            "message": "Chtěla bych posekat zahradu."}
    base.update(over)
    return base


def add_coupon(db, doc):
    asyncio.run(db.coupons.insert_one(doc))


def coupon(db, code):
    return asyncio.run(db.coupons.find_one({"code": code}))


# ─── 1. kupóny ───────────────────────────────────────────────────────────────

def test_newsletter_kupon_jde_overit(env):
    c = env["client"]
    r = c.post("/api/subscribe", json={"email": "novy@example.com"})
    code = r.json()["coupon_code"]
    v = c.post("/api/coupons/validate", json={"code": code})
    assert v.status_code == 200, v.text
    assert v.json()["discount_percent"] == 5


def test_stary_newsletter_kupon_bez_active_je_platny(env):
    add_coupon(env["db"], {"code": "SEKNUOLD01", "discount_percent": 5, "email": "a@b.cz", "used": False})
    v = env["client"].post("/api/coupons/validate", json={"code": "seknuold01"})
    assert v.status_code == 200, v.text


def test_newsletter_kupon_po_objednavce_pouzity(env):
    add_coupon(env["db"], {"code": "SEKNUNEWS1", "discount_percent": 5, "email": "jan@example.com",
                           "used": False})
    r = env["client"].post("/api/bookings", json=booking_payload(coupon_code="seknunews1"))
    assert r.status_code == 200, r.text
    assert coupon(env["db"], "SEKNUNEWS1")["used"] is True
    v = env["client"].post("/api/coupons/validate", json={"code": "SEKNUNEWS1"})
    assert v.status_code == 400
    assert "použit" in v.json()["detail"]


def test_admin_kupon_prezije_objednavky(env):
    add_coupon(env["db"], {"id": "k1", "code": "JARO10", "discount_percent": 10, "uses_count": 0,
                           "active": True})
    for _ in range(3):
        r = env["client"].post("/api/bookings", json=booking_payload(coupon_code="JARO10"))
        assert r.status_code == 200, r.text
    doc = coupon(env["db"], "JARO10")
    assert doc["active"] is True and doc["uses_count"] == 3
    assert env["client"].post("/api/coupons/validate", json={"code": "JARO10"}).status_code == 200


def test_admin_kupon_respektuje_max_uses(env):
    add_coupon(env["db"], {"id": "k2", "code": "LETAK2", "discount_percent": 10, "uses_count": 0,
                           "active": True, "max_uses": 2})
    for _ in range(2):
        env["client"].post("/api/bookings", json=booking_payload(coupon_code="LETAK2"))
    assert coupon(env["db"], "LETAK2")["uses_count"] == 2
    v = env["client"].post("/api/coupons/validate", json={"code": "LETAK2"})
    assert v.status_code == 400
    # třetí objednávka projde (poptávku neztratíme), jen bez slevy
    r = env["client"].post("/api/bookings", json=booking_payload(coupon_code="LETAK2"))
    assert r.status_code == 200
    assert coupon(env["db"], "LETAK2")["uses_count"] == 2
    saved = env["db"].bookings.docs[-1]
    assert saved.get("coupon_discount_percent") is None


def test_deaktivovany_kupon_neplati(env):
    add_coupon(env["db"], {"id": "k3", "code": "STOP5", "discount_percent": 5, "active": False})
    assert env["client"].post("/api/coupons/validate", json={"code": "STOP5"}).status_code == 400


def test_objednavka_uklada_kupon_a_slevu(env):
    add_coupon(env["db"], {"id": "k4", "code": "JARO15", "discount_percent": 15, "uses_count": 0,
                           "active": True})
    env["client"].post("/api/bookings", json=booking_payload(coupon_code="jaro15"))
    saved = env["db"].bookings.docs[-1]
    assert saved["coupon_code"] == "JARO15"
    assert saved["coupon_discount_percent"] == 15


def test_admin_muze_nastavit_max_uses(env):
    src = open(server.__file__, encoding="utf-8").read()
    assert "max_uses: Optional[int]" in src


# ─── 2. upozornění majitele ──────────────────────────────────────────────────

def test_email_majiteli_se_opakuje(env):
    env["resend"].fail_times = 2  # bez e-mailu zákazníka: 1. a 2. pokus pro majitele selžou
    r = env["client"].post("/api/bookings", json=booking_payload(customer_email=None))
    assert r.status_code == 200
    assert len(env["resend"].to(OWNER)) == 1


def test_selhani_vsech_pokusu_neshodi_request(env):
    env["resend"].fail_times = 99
    r = env["client"].post("/api/bookings", json=booking_payload())
    assert r.status_code == 200
    assert len(env["db"].bookings.docs) == 1


def test_ntfy_push_pri_objednavce(env, monkeypatch):
    monkeypatch.setenv("NTFY_TOPIC", "seknuto-tajne")
    env["client"].post("/api/bookings", json=booking_payload())
    assert len(env["posts"]) == 1
    p = env["posts"][0]
    assert p["url"] == "https://ntfy.sh/seknuto-tajne"
    text = p["content"].decode("utf-8")
    assert "Jan Novák" in text and "+420 777 000 111" in text and "Dvůr Králové" in text
    assert server.SERVICE_NAMES_CZ.get("lawn_mowing", "lawn_mowing") in text


def test_ntfy_push_pri_kontaktu_a_vlastni_url(env, monkeypatch):
    monkeypatch.setenv("NTFY_TOPIC", "t1")
    monkeypatch.setenv("NTFY_URL", "https://ntfy.example.cz/")
    env["client"].post("/api/contact", json=contact_payload())
    assert env["posts"][0]["url"] == "https://ntfy.example.cz/t1"
    text = env["posts"][0]["content"].decode("utf-8")
    assert "Eva Dvořáková" in text and "603 123 456" in text


def test_bez_ntfy_topic_se_nic_neposila(env):
    env["client"].post("/api/bookings", json=booking_payload())
    assert env["posts"] == []


def test_chyba_ntfy_neshodi_request(env, monkeypatch):
    monkeypatch.setenv("NTFY_TOPIC", "t1")
    monkeypatch.setattr(server.httpx, "AsyncClient", make_http([], fail=True))
    assert env["client"].post("/api/bookings", json=booking_payload()).status_code == 200
    assert env["client"].post("/api/contact", json=contact_payload()).status_code == 200


def test_chybejici_admin_email_je_error_v_logu(monkeypatch, caplog):
    monkeypatch.setattr(server, "ADMIN_EMAIL", "")
    with caplog.at_level(logging.ERROR):
        server.check_notification_config()
    assert any(r.levelno == logging.ERROR and "ADMIN_EMAIL" in r.getMessage() for r in caplog.records)


# ─── 3. e-maily na pozadí + idempotence ──────────────────────────────────────

def test_emaily_jdou_pres_background_tasks():
    import inspect
    src = inspect.getsource(server.create_booking) + inspect.getsource(server.submit_contact_form)
    assert "resend.Emails.send" not in src
    assert "add_task" in src


def test_objednavka_posle_zakaznikovi_i_majiteli(env):
    env["client"].post("/api/bookings", json=booking_payload())
    assert len(env["resend"].to("jan@example.com")) == 1
    assert len(env["resend"].to(OWNER)) == 1
    assert env["resend"].contacts[0]["email"] == "jan@example.com"


def test_idempotentni_objednavka(env):
    c = env["client"]
    r1 = c.post("/api/bookings", json=booking_payload(client_request_id="abc-123"))
    r2 = c.post("/api/bookings", json=booking_payload(client_request_id="abc-123"))
    assert r1.status_code == r2.status_code == 200
    assert r1.json()["id"] == r2.json()["id"]
    assert len(env["db"].bookings.docs) == 1
    assert len(env["resend"].to(OWNER)) == 1


def test_idempotentni_kontakt(env):
    c = env["client"]
    r1 = c.post("/api/contact", json=contact_payload(client_request_id="k-1"))
    r2 = c.post("/api/contact", json=contact_payload(client_request_id="k-1"))
    assert r1.json() == r2.json()
    assert len(env["db"].contact_messages.docs) == 1
    assert len(env["resend"].to(OWNER)) == 1


def test_ruzne_request_id_jsou_dve_objednavky(env):
    c = env["client"]
    c.post("/api/bookings", json=booking_payload(client_request_id="a"))
    c.post("/api/bookings", json=booking_payload(client_request_id="b"))
    c.post("/api/bookings", json=booking_payload())
    assert len(env["db"].bookings.docs) == 3


def test_prilis_dlouhe_request_id(env):
    r = env["client"].post("/api/bookings", json=booking_payload(client_request_id="x" * 65))
    assert r.status_code == 422


# ─── 4. nepovinný e-mail, telefon ────────────────────────────────────────────

def test_objednavka_bez_emailu(env):
    r = env["client"].post("/api/bookings", json=booking_payload(customer_email=""))
    assert r.status_code == 200, r.text
    assert r.json()["customer_email"] is None
    assert env["resend"].contacts == []
    assert [m["to"] for m in env["resend"].sent] == [[OWNER]]


def test_objednavka_bez_telefonu_s_emailem(env):
    payload = booking_payload()
    del payload["customer_phone"]
    assert env["client"].post("/api/bookings", json=payload).status_code == 200


def test_objednavka_bez_telefonu_i_emailu(env):
    r = env["client"].post("/api/bookings", json=booking_payload(customer_phone="", customer_email=""))
    assert r.status_code == 422
    assert "telefon" in r.text.lower()


def test_kontakt_bez_emailu(env):
    r = env["client"].post("/api/contact", json=contact_payload(email=""))
    assert r.status_code == 200, r.text
    assert [m["to"] for m in env["resend"].sent] == [[OWNER]]


def test_kontakt_bez_telefonu_i_emailu(env):
    r = env["client"].post("/api/contact", json=contact_payload(email="", phone=""))
    assert r.status_code == 422


@pytest.mark.parametrize("phone", ["495 123 456", "+49 30 1234567", "(+420) 603-123-456",
                                   "00421 905 123 456", "+44 20 7946 0958"])
def test_telefon_pevne_linky_a_zahranici(env, phone):
    r = env["client"].post("/api/bookings", json=booking_payload(customer_phone=phone))
    assert r.status_code == 200, r.text


@pytest.mark.parametrize("phone", ["12345", "abc", "777 000 111 222 333 444 555", "777000111; DROP"])
def test_neplatny_telefon(env, phone):
    r = env["client"].post("/api/bookings", json=booking_payload(customer_phone=phone))
    assert r.status_code == 422


# ─── 5. poukazy česky ────────────────────────────────────────────────────────

def _voucher(**over):
    base = {"id": "v1", "code": "POUKAZ1", "display_name": "Sleva", "discount_type": "percentage",
            "discount_value": 10, "max_uses": 1, "uses_count": 0, "status": "active",
            "valid_from": "2020-01-01T00:00:00+00:00", "valid_until": "2099-01-01T00:00:00+00:00"}
    base.update(over)
    return base


@pytest.mark.parametrize("over", [
    {"valid_until": "2021-01-01T00:00:00+00:00"},
    {"status": "inactive"},
    {"uses_count": 1},
    {"valid_from": "2099-01-01T00:00:00+00:00", "valid_until": "2099-06-01T00:00:00+00:00"},
])
def test_chyby_poukazu_cesky(env, over):
    asyncio.run(env["db"].vouchers.insert_one(_voucher(**over)))
    r = env["client"].get("/api/vouchers/POUKAZ1")
    err = r.json()["validation_error"]
    assert err and "Voucher" not in err and "poukaz" in err.lower()
    claim = env["client"].post("/api/vouchers/POUKAZ1/claim")
    if claim.status_code == 400:
        assert "Voucher" not in claim.json()["detail"]


def test_nenalezeny_poukaz_cesky(env):
    r = env["client"].get("/api/vouchers/NEEXISTUJE")
    assert r.status_code == 404 and "Voucher" not in r.json()["detail"]
    r = env["client"].post("/api/vouchers/NEEXISTUJE/claim")
    assert r.status_code == 404 and "Voucher" not in r.json()["detail"]
