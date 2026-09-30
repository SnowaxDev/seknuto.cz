"""Jednotné e-maily: escapování vstupů od zákazníků a obsah šablon."""
import re

import emails

B = {"id": "abcdef12-3456", "customer_name": "Jana <b>Nováková</b>", "customer_phone": "730 111 222",
     "customer_email": "jana@example.cz", "property_address": "Husova 12, Dvůr Králové",
     "notes": '<a href="https://zly.example">klikni</a>', "service": "lawn_mowing", "deadline": "2weeks",
     "preferred_channel": "whatsapp", "property_size": 450, "scheduled_date": "2026-10-03", "scheduled_time": "8:00",
     "final_price": 3500}
ALL = [
    emails.customer_received(B, "Sekání trávy"),
    emails.customer_confirmed(B, "Sekání trávy"),
    emails.customer_completed(B, "Sekání trávy", "https://www.firmy.cz/detail/13988364"),
    emails.customer_cancelled(B, "Sekání trávy"),
    emails.contact_ack("Jana"),
    emails.custom_message("Jana", "Dobrý den,\n\nje poptávka aktuální?", "Sekání trávy", B),
    emails.marketing("Jana", "Podzimní údržba", unsubscribe_url="https://seknuto.cz/odhlasit?t=x"),
    emails.admin_new_booking(B, "Sekání trávy", "Google Ads"),
    emails.admin_contact("Petr <script>", "p@example.cz", "731 222 333", "Dotaz\n<img src=x onerror=alert(1)>"),
]


def test_vstupy_zakazniku_jsou_escapovane():
    for html in ALL:
        assert "<b>Nováková</b>" not in html
        assert '<a href="https://zly.example">' not in html
        assert "<script>" not in html and "<img src=x" not in html
    assert "&lt;a href=&quot;https://zly.example&quot;&gt;" in emails.admin_new_booking(B, "Sekání", "")


def test_jednotny_ramec_bez_gradientu_a_s_nahledem():
    for html in ALL:
        assert "linear-gradient" not in html
        assert 'lang="cs"' in html and "IČO 24889229" in html
        assert re.search(r'<div style="display:none;[^"]*">[^<]{3,}', html), "chybí náhledový text"


def test_obsah_sablon():
    received = ALL[0]
    assert "ABCDEF12" in received and "do 14 dnů" in received and "přes WhatsApp" in received
    assert "Zavoláme" not in received  # nesliboval volání
    assert "3. 10. 2026, 8:00" in ALL[1] and "3 500 Kč" in ALL[1]
    assert "firmy.cz/detail/13988364" in ALL[2]
    assert "Odhlásit se z nabídek" in ALL[6]
    admin = ALL[7]
    assert "https://wa.me/420730111222" in admin and "mapy.cz" in admin and "Google Ads" in admin
    assert "/admin#objednavky" in admin


def test_prosty_text_na_odstavce():
    out = emails.text_to_html("Ahoj\nřádek\n\nDruhý")
    assert out.count("<p") == 2 and "Ahoj<br>řádek" in out
