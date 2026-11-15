"""Krátký formulář na stránkách služeb: poptávka bez e-mailu + atribuce."""
import os

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

from server import BookingCreate, LeadAttribution  # noqa: E402


def _base(**kw):
    data = dict(service="other", property_size=0, preferred_date="2026-11-20",
                customer_name="Jan", customer_phone="730588372", property_address="Trutnov")
    data.update(kw)
    return data


def test_poptavka_bez_emailu_projde():
    b = BookingCreate(**_base())
    assert b.customer_email is None


def test_prazdny_email_je_jako_zadny():
    assert BookingCreate(**_base(customer_email="  ")).customer_email is None


def test_spatny_email_dal_neprojde():
    import pytest
    with pytest.raises(Exception):
        BookingCreate(**_base(customer_email="neni-email"))


def test_atribuce_nese_zdroj_a_formular():
    a = LeadAttribution(referrer="www.firmy.cz", source="firmy.cz", form_location="kratky-formular:kaceni-stromu-trutnov")
    assert a.referrer == "www.firmy.cz"
    assert a.form_location.endswith("trutnov")
