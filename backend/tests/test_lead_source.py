"""„Jak jste se o nás dozvěděli?“ – uložení k poptávce a zobrazení v adminu."""
import os
import sys

import pytest
from pydantic import ValidationError

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import emails  # noqa: E402
import server  # noqa: E402

BASE = dict(
    service="other", property_size=100, preferred_date="2026-11-20",
    customer_name="Jana Nováková", customer_phone="730111222",
    customer_email="jana@example.cz", property_address="Hradec Králové",
)


def test_zdroj_se_ulozi_k_poptavce():
    data = server.BookingCreate(**BASE, lead_source="ai")
    booking = server.Booking(**data.model_dump())
    assert booking.model_dump()["lead_source"] == "ai"


def test_vsechny_moznosti_formulare_jsou_platne():
    for src in server.LEAD_SOURCE_IDS:
        assert server.BookingCreate(**BASE, lead_source=src).lead_source == src
        assert server.LEAD_SOURCE_LABELS[src]


def test_neznamy_zdroj_se_odmitne():
    with pytest.raises(ValidationError):
        server.BookingCreate(**BASE, lead_source="tiktok<script>")


def test_starsi_klient_bez_zdroje_projde():
    assert server.BookingCreate(**BASE).lead_source is None
    assert server.BookingCreate(**BASE, lead_source="").lead_source is None


def test_admin_email_ukaze_odkud_se_zakaznik_dozvedel():
    booking = server.Booking(**server.BookingCreate(**BASE, lead_source="google_maps").model_dump())
    html = server.get_admin_email_html(booking)
    assert "Dozvěděl se" in html and "Google mapa" in html


def test_admin_email_bez_zdroje_radek_vynecha():
    html = emails.admin_new_booking({**BASE, "id": "x"}, "Sekání", "")
    assert "Dozvěděl se" not in html
