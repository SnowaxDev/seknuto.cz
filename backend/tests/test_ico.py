"""Nepovinné IČO a název firmy ve formulářích: validace, uložení do modelu, řádky v e-mailu majiteli."""
import os

import pytest
from pydantic import ValidationError

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import emails  # noqa: E402
import server  # noqa: E402


def test_normalize_ico():
    assert server.normalize_ico("47114983") == "47114983"
    assert server.normalize_ico("471 149 83") == "47114983"
    assert server.normalize_ico("19") == "00000019"
    assert server.normalize_ico("47114984") is None      # špatná kontrolní číslice
    assert server.normalize_ico("12345678") is None
    assert server.normalize_ico("abc") is None and server.normalize_ico("") is None


def test_contact_form_ico_company():
    base = {"name": "Jan", "email": "jan@example.cz", "message": "Dobrý den"}
    assert server.ContactForm(**base).ico is None
    f = server.ContactForm(**base, ico="471 149 83", company="  Pošta  ")
    assert (f.ico, f.company) == ("47114983", "Pošta")
    assert server.ContactForm(**base, ico="", company="").company is None
    with pytest.raises(ValidationError, match="IČO není platné"):
        server.ContactForm(**base, ico="12345678")


def test_booking_carries_ico_company():
    data = {"service": "lawn_mowing", "property_size": 300, "preferred_date": "2026-12-10", "customer_name": "Firma",
            "customer_phone": "730111222", "customer_email": "f@example.cz", "property_address": "Dvůr Králové",
            "ico": "47114983", "company": "Pošta s.p."}
    if "lawn_mowing" not in server.SERVICE_PRICES and "lawn_mowing" not in server.PACKAGE_TIERED_PRICING:
        data["service"] = "other"
    b = server.Booking(**server.BookingCreate(**data).model_dump())
    assert (b.ico, b.company) == ("47114983", "Pošta s.p.")
    with pytest.raises(ValidationError):
        server.BookingCreate(**{**data, "ico": "1234"})


def test_admin_emails_show_company_escaped():
    html = emails.admin_contact("Petr", "p@example.cz", "", "Dotaz", company="<b>Zlá</b> s.r.o.", ico="47114983")
    assert "&lt;b&gt;Zlá&lt;/b&gt; s.r.o." in html and "<b>Zlá</b>" not in html
    assert "ares.gov.cz/ekonomicke-subjekty?ico=47114983" in html
    b = {"id": "abc", "customer_name": "Jana", "company": "Pošta", "ico": "47114983"}
    assert "Pošta" in emails.admin_new_booking(b, "Sekání", "") and "IČO" in emails.admin_new_booking(b, "Sekání", "")
    assert "ares.gov.cz/ekonomicke-subjekty?ico=" not in emails.admin_contact("Petr", "p@example.cz", "", "Dotaz")  # bez firmy bez řádků
