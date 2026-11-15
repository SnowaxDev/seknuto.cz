"""Poptávka z webu (audit 11/2026): nepovinný e-mail, kácení, fotky."""
import asyncio
import os

import pytest
from pydantic import ValidationError

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import server  # noqa: E402
from fakedb import FakeDb  # noqa: E402

JPEG = "data:image/jpeg;base64," + "A" * 1000


def _payload(**kw):
    base = dict(service="tree_felling", property_size=0, preferred_date="2026-12-01",
                customer_name="Jan Novák", customer_phone="730 588 372",
                property_address="Dvůr Králové", notes="[KÁCENÍ] Počet stromů: 1")
    base.update(kw)
    return base


@pytest.fixture
def db(monkeypatch):
    fake = FakeDb()
    monkeypatch.setattr(server, "db", fake)
    monkeypatch.setattr(server, "RESEND_API_KEY", None)

    async def _no_client(**_):
        return None, False

    async def _no_calendar(_):
        return None
    monkeypatch.setattr(server, "_upsert_client", _no_client)
    monkeypatch.setattr(server, "add_booking_to_google_calendar", _no_calendar)
    return fake


def test_kaceni_je_platna_sluzba():
    assert server.BookingCreate(**_payload()).service == "tree_felling"


def test_email_je_nepovinny_a_prazdny_retezec_projde():
    assert server.BookingCreate(**_payload()).customer_email is None
    assert server.BookingCreate(**_payload(customer_email="  ")).customer_email is None


def test_vyplneny_email_se_porad_kontroluje():
    with pytest.raises(ValidationError):
        server.BookingCreate(**_payload(customer_email="neni-email"))


def test_fotky_se_ulozi_zvlast_a_poptavka_nese_jen_pocet(db):
    booking = asyncio.run(server.create_booking(server.BookingCreate(**_payload(photos=[JPEG, JPEG]))))
    assert booking.photo_count == 2
    assert booking.customer_email == ""
    stored = db.bookings.docs[0]
    assert "photos" not in stored and stored["photo_count"] == 2
    assert db.booking_photos.docs[0] == {"booking_id": booking.id, "photos": [JPEG, JPEG],
                                         "created_at": booking.created_at}


def test_bez_fotek_nevznika_zaznam_fotek(db):
    asyncio.run(server.create_booking(server.BookingCreate(**_payload())))
    assert db.booking_photos.docs == []


@pytest.mark.parametrize("photos", [
    [JPEG] * 4,                                         # víc než 3
    ["data:text/html;base64,PHNjcmlwdD4="],             # jiný typ než obrázek
    ["data:image/jpeg;base64," + "A" * 2_100_000],      # příliš velká
])
def test_neplatne_fotky_neprojdou(photos):
    with pytest.raises(ValidationError):
        server.BookingCreate(**_payload(photos=photos))
