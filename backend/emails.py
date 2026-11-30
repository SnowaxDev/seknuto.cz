"""E-maily SeknuTo.cz – jeden vzhled pro všechny zprávy.

Proč tabulky a inline styly: Outlook (Word renderer) ignoruje flexbox,
gradienty, border-radius na divech i box-shadow. Tabulkový layout s barvou
v `bgcolor` vypadá stejně v Outlooku, Gmailu i Apple Mailu.

Všechno, co vyplnil zákazník (jméno, adresa, poznámka…), se escapuje –
do e-mailu majiteli se tak nedá propašovat HTML ani falešný odkaz.
"""
from __future__ import annotations

import html
from typing import Iterable, Optional
from urllib.parse import quote

BRAND = "#1B4332"
GREEN = "#2E8B3E"
TEXT = "#1F2937"
MUTED = "#6B7280"
LINE = "#E5E7EB"
BG = "#F3F5F2"
WA_NUMBER = "420730588372"
SITE = "https://seknuto.cz"
FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif"

DEADLINE_CZ = {
    "asap": "co nejdřív", "2weeks": "do 14 dnů", "month": "do měsíce", "season": "nespěchá",
}
CHANNEL_CZ = {"whatsapp": "přes WhatsApp", "email": "e-mailem", "phone": "telefonicky"}


def esc(value) -> str:
    return html.escape(str(value if value is not None else ""), quote=True)


def text_to_html(text: str) -> str:
    """Prostý text → bezpečné HTML s odstavci a zalomením řádků."""
    paras = [p.strip() for p in str(text or "").replace("\r\n", "\n").split("\n\n") if p.strip()]
    return "".join(
        f'<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:{TEXT};">{esc(p).replace(chr(10), "<br>")}</p>'
        for p in paras
    )


def wa_link(text: str = "", number: str = WA_NUMBER) -> str:
    return f"https://wa.me/{number}" + (f"?text={quote(text)}" if text else "")


def wa_number(phone: str) -> str:
    digits = "".join(c for c in str(phone or "") if c.isdigit())
    if len(digits) == 9:
        return "420" + digits
    return digits[2:] if digits.startswith("00") else digits


def booking_number(booking_id: str) -> str:
    """Stejné číslo, jaké zákazník vidí po odeslání poptávky na webu."""
    return str(booking_id or "")[:8].upper()


# ─── Stavební prvky ────────────────────────────────────────────────────────

def button(label: str, url: str, color: str = GREEN, text_color: str = "#ffffff") -> str:
    """„Neprůstřelné“ tlačítko – barva je na buňce tabulky, takže ho Outlook nezahodí."""
    return (
        f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:4px;">'
        f'<tr><td bgcolor="{color}" style="border-radius:999px;background:{color};'
        f'{"border:2px solid " + text_color + ";" if color.lower() == "#ffffff" else ""}">'
        f'<a href="{esc(url)}" target="_blank" style="display:inline-block;padding:13px 26px;font-family:{FONT};'
        f'font-size:15px;font-weight:700;color:{text_color};text-decoration:none;border-radius:999px;">{esc(label)}</a>'
        f'</td></tr></table>'
    )


def buttons(*items: str) -> str:
    return f'<div style="text-align:center;margin:8px 0 18px;">{"".join(items)}</div>'


def details(rows: Iterable[tuple[str, Optional[str]]], title: Optional[str] = None) -> str:
    """Tabulka detailů (štítek → hodnota). Hodnoty se escapují; prázdné řádky se vynechají."""
    body = "".join(
        f'<tr><td style="padding:9px 0;border-bottom:1px solid {LINE};font-size:14px;color:{MUTED};width:38%;vertical-align:top;">{esc(k)}</td>'
        f'<td style="padding:9px 0;border-bottom:1px solid {LINE};font-size:14px;color:{TEXT};font-weight:600;text-align:right;">{v}</td></tr>'
        for k, v in rows if v not in (None, "")
    )
    head = f'<p style="margin:0 0 6px;font-size:13px;font-weight:700;color:{BRAND};text-transform:uppercase;letter-spacing:.06em;">{esc(title)}</p>' if title else ""
    return (f'<div style="margin:6px 0 20px;">{head}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
            f'style="border-collapse:collapse;">{body}</table></div>')


def note(content_html: str, tone: str = "green") -> str:
    colors = {"green": ("#F0FAF2", "#CDEBD5", "#14532D"), "amber": ("#FFF8E6", "#F6E0A6", "#78350F"),
              "gray": ("#F6F7F6", LINE, TEXT)}
    bg, border, color = colors.get(tone, colors["green"])
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;"><tr>'
            f'<td bgcolor="{bg}" style="background:{bg};border:1px solid {border};border-radius:12px;padding:14px 16px;'
            f'font-size:14px;line-height:1.55;color:{color};font-family:{FONT};">{content_html}</td></tr></table>')


def layout(*, title: str, preheader: str, body: str, eyebrow: str = "", footer_extra: str = "") -> str:
    """Celý e-mail. `body` je hotové (bezpečné) HTML obsahu."""
    return f"""<!DOCTYPE html>
<html lang="cs"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>{esc(title)}</title></head>
<body style="margin:0;padding:0;background:{BG};font-family:{FONT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:{BG};">{esc(preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="{BG}" style="background:{BG};">
<tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
    <tr><td style="padding:0 4px 14px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="font-size:20px;font-weight:800;color:{BRAND};font-family:{FONT};">SeknuTo<span style="color:{GREEN};">.cz</span></td>
        <td align="right" style="font-size:12px;color:{MUTED};font-family:{FONT};">Zahrada bez starostí</td>
      </tr></table>
    </td></tr>
    <tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid {LINE};border-radius:18px;padding:30px 28px;">
      {f'<p style="margin:0 0 6px;font-size:12px;font-weight:700;color:{GREEN};text-transform:uppercase;letter-spacing:.08em;">{esc(eyebrow)}</p>' if eyebrow else ''}
      <h1 style="margin:0 0 18px;font-size:24px;line-height:1.25;color:{TEXT};font-family:{FONT};">{esc(title)}</h1>
      {body}
    </td></tr>
    <tr><td style="padding:18px 8px 0;text-align:center;font-size:12px;line-height:1.6;color:{MUTED};font-family:{FONT};">
      Dotaz? Napište na <a href="{wa_link()}" style="color:{GREEN};font-weight:600;text-decoration:none;">WhatsApp 730 588 372</a>
      nebo <a href="mailto:info@seknuto.cz" style="color:{GREEN};text-decoration:none;">info@seknuto.cz</a><br>
      SeknuTo.cz · Dušan Macháček · IČO 24889229 · Dvůr Králové nad Labem
      {footer_extra}
    </td></tr>
  </table>
</td></tr></table>
</body></html>"""


def greeting(name: str) -> str:
    first = (str(name or "").strip().split(" ") or [""])[0]
    return f'<p style="margin:0 0 14px;font-size:15px;color:{TEXT};">Dobrý den{", " + esc(first) if first else ""},</p>'


# ─── Zákaznické e-maily ────────────────────────────────────────────────────

def customer_received(b: dict, service_name: str) -> str:
    num = booking_number(b.get("id"))
    channel = CHANNEL_CZ.get(b.get("preferred_channel") or "", "telefonicky nebo přes WhatsApp")
    wa = wa_link(f"Dobrý den, posílám fotky k poptávce č. {num}.")
    body = (
        greeting(b.get("customer_name"))
        + f'<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:{TEXT};">děkujeme za poptávku – máme ji. '
        f'Ozveme se vám <strong>do 24 hodin {esc(channel)}</strong> a domluvíme obhlídku nebo rovnou cenu.</p>'
        + details([
            ("Číslo poptávky", f'<span style="font-family:monospace;letter-spacing:.08em;">{esc(num)}</span>'),
            ("Služba", esc(service_name)),
            ("Kdy by se to hodilo", esc(DEADLINE_CZ.get(b.get("deadline") or "", "")) or None),
            ("Adresa", esc(b.get("property_address"))),
            ("Cena", "po bezplatné obhlídce"),
        ], "Shrnutí")
        + note("<strong>Chcete to urychlit?</strong> Pošlete nám přes WhatsApp pár fotek zahrady – "
               "často pak řekneme cenu i bez obhlídky.")
        + buttons(button("Poslat fotky přes WhatsApp", wa, "#128C7E"))
    )
    return layout(title="Poptávku máme", eyebrow="Potvrzení poptávky",
                  preheader=f"Ozveme se do 24 hodin. Číslo poptávky {num}.", body=body)


def _termin(b: dict) -> str:
    day = b.get("scheduled_date") or ""
    if day and len(day) >= 10:
        y, m, d = day[:10].split("-")
        t = f"{int(d)}. {int(m)}. {y}"
        return esc(t + (f", {b.get('scheduled_time')}" if b.get("scheduled_time") else ""))
    return "domluvíme s vámi"


def customer_confirmed(b: dict, service_name: str) -> str:
    body = (
        greeting(b.get("customer_name"))
        + f'<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:{TEXT};">zakázku jsme potvrdili. Těšíme se na vás!</p>'
        + details([
            ("Služba", esc(service_name)),
            ("Termín", _termin(b)),
            ("Adresa", esc(b.get("property_address"))),
            ("Cena", f"{b['final_price']:,} Kč".replace(",", " ") if b.get("final_price") else None),
        ], "Domluveno")
        + note("Prosíme, zajistěte volný přístup na pozemek. Kdyby se něco změnilo, stačí napsat.", "amber")
        + buttons(button("Napsat na WhatsApp", wa_link(f"Dobrý den, píšu k zakázce č. {booking_number(b.get('id'))}. "), "#128C7E"))
    )
    return layout(title="Termín je potvrzený", eyebrow="Potvrzení zakázky",
                  preheader=f"{service_name} – termín {_termin(b)}.", body=body)


def customer_completed(b: dict, service_name: str, review_url: str = "") -> str:
    review = review_url or wa_link(f"Hodnocení SeknuTo.cz (zakázka {booking_number(b.get('id'))}): ")
    body = (
        greeting(b.get("customer_name"))
        + f'<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:{TEXT};">práci jsme dokončili. '
        f'Děkujeme za důvěru – doufáme, že se vám výsledek líbí.</p>'
        + details([("Hotovo", esc(service_name)), ("Adresa", esc(b.get("property_address")))])
        + note("<strong>Pomůžete nám?</strong> Krátké hodnocení nám pomáhá víc než jakákoli reklama.")
        + buttons(button("Ohodnotit naši práci", review), button("Objednat znovu", f"{SITE}/rezervace", "#ffffff", BRAND))
        + f'<p style="margin:0;font-size:13px;color:{MUTED};text-align:center;">Trávník je nejhezčí, když se seká každé 2–3 týdny. '
        f'Rádi vám nastavíme pravidelnou údržbu.</p>'
    )
    return layout(title="Hotovo – děkujeme!", eyebrow="Zakázka dokončena",
                  preheader="Práci jsme dokončili. Budeme rádi za hodnocení.", body=body)


def customer_cancelled(b: dict, service_name: str) -> str:
    body = (
        greeting(b.get("customer_name"))
        + f'<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:{TEXT};">zakázku <strong>{esc(service_name)}</strong> '
        f'jsme bohužel zrušili. Omlouváme se za komplikace.</p>'
        + note("Rádi pro vás najdeme náhradní termín – stačí odpovědět na tento e-mail nebo napsat na WhatsApp.", "gray")
        + buttons(button("Domluvit nový termín", wa_link("Dobrý den, chtěl(a) bych domluvit nový termín."), "#128C7E"),
                  button("Nová poptávka", f"{SITE}/rezervace", "#ffffff", BRAND))
    )
    return layout(title="Zakázka je zrušená", eyebrow="Změna zakázky",
                  preheader="Rádi pro vás najdeme náhradní termín.", body=body)


def contact_ack(name: str) -> str:
    body = (
        greeting(name)
        + f'<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:{TEXT};">děkujeme za zprávu. '
        f'Odpovíme <strong>do 24 hodin</strong>.</p>'
        + note("Potřebujete odpověď hned? Napište nám na WhatsApp – bývá to nejrychlejší.")
        + buttons(button("Napsat na WhatsApp", wa_link(), "#128C7E"), button("Nezávazná poptávka", f"{SITE}/rezervace", "#ffffff", BRAND))
    )
    return layout(title="Zprávu máme", eyebrow="SeknuTo.cz", preheader="Odpovíme do 24 hodin.", body=body)


def custom_message(customer_name: str, message: str, service_name: str, b: dict,
                   cta_label: str = "", cta_url: str = "", review_links: Iterable[tuple[str, str]] = ()) -> str:
    """E-mail napsaný v adminu (šablony „je poptávka aktuální?“ atd.)."""
    extra = ""
    if cta_label.strip() and cta_url.strip():
        extra += buttons(button(cta_label.strip(), cta_url.strip()))
    reviews = [button(label, url) for label, url in review_links if (url or "").strip()]
    if reviews:
        extra += note("<strong>Byli jste spokojeni?</strong> Budeme moc rádi za hodnocení.") + buttons(*reviews)
    body = (
        greeting(customer_name) + text_to_html(message) + extra
        + details([("Služba", esc(service_name)), ("Termín", _termin(b) if b.get("scheduled_date") else None),
                   ("Adresa", esc(b.get("property_address")))], "K zakázce")
    )
    first_line = next((l for l in str(message or "").splitlines() if l.strip()), "")
    return layout(title="Zpráva k vaší zakázce", eyebrow="SeknuTo.cz", preheader=first_line[:120], body=body)


def marketing(name: str, message: str, cta_label: str = "", cta_url: str = "",
              review_links: Iterable[tuple[str, str]] = (), unsubscribe_url: str = "", voucher_html: str = "",
              title: str = "Novinky ze SeknuTo.cz") -> str:
    extra = voucher_html
    if (cta_label or "").strip() and (cta_url or "").strip():
        extra += buttons(button(cta_label.strip(), cta_url.strip()))
    reviews = [button(label, url) for label, url in review_links if (url or "").strip()]
    if reviews:
        extra += buttons(*reviews)
    unsub = (f'<br><a href="{esc(unsubscribe_url)}" style="color:{MUTED};text-decoration:underline;">Odhlásit se z nabídek</a>'
             if unsubscribe_url else "")
    first_line = next((l for l in str(message or "").splitlines() if l.strip()), "")
    return layout(title=title, eyebrow="Nabídka a novinky", preheader=first_line[:120],
                  body=greeting(name) + text_to_html(message) + extra, footer_extra=unsub)


# ─── E-maily majiteli ──────────────────────────────────────────────────────

def company_rows(company: Optional[str], ico: Optional[str]) -> list:
    """Řádky Firma / IČO pro details() (prázdné se vynechají); IČO s odkazem do ARES."""
    return [("Firma", esc(company) or None),
            ("IČO", f'<a href="https://ares.gov.cz/ekonomicke-subjekty?ico={esc(ico)}" style="color:{GREEN};">{esc(ico)}</a>'
             if ico else None)]


def admin_new_booking(b: dict, service_name: str, source: str = "") -> str:
    name = b.get("customer_name") or ""
    first = name.split(" ")[0] if name else ""
    phone = b.get("customer_phone") or ""
    wa = f"https://wa.me/{wa_number(phone)}?text=" + quote(
        f"Dobrý den{', ' + first if first else ''}, děkujeme za poptávku ({service_name}) přes SeknuTo.cz. ")
    actions = [button("Odpovědět na WhatsApp", wa, "#128C7E")] if phone else []
    if phone:
        actions.append(button("Zavolat", f"tel:{phone.replace(' ', '')}", "#ffffff", BRAND))
    actions.append(button("Otevřít v adminu", f"{SITE}/admin#objednavky", BRAND))
    addr = b.get("property_address") or ""
    body = (
        details([
            ("Zákazník", esc(name)),
            *company_rows(b.get("company"), b.get("ico")),
            ("Telefon", f'<a href="tel:{esc(phone)}" style="color:{GREEN};">{esc(phone)}</a>' if phone else None),
            ("E-mail", f'<a href="mailto:{esc(b.get("customer_email"))}" style="color:{GREEN};">{esc(b.get("customer_email"))}</a>'
             if b.get("customer_email") else None),
            ("Adresa", f'<a href="https://mapy.cz/zakladni?q={quote(addr)}" style="color:{GREEN};">{esc(addr)}</a>' if addr else None),
            ("Služba", esc(service_name)),
            ("Plocha", f"{int(b['property_size'])} m²" if b.get("property_size") else None),
            ("Kdy", esc(DEADLINE_CZ.get(b.get("deadline") or "", "")) or None),
            ("Ozvat se", esc(CHANNEL_CZ.get(b.get("preferred_channel") or "", "")) or None),
            ("Zdroj", esc(source) or None),
            ("Číslo", esc(booking_number(b.get("id")))),
        ], "Poptávka")
        + (note(f"<strong>Poznámka zákazníka:</strong><br>{esc(b.get('notes')).replace(chr(10), '<br>')}", "amber") if b.get("notes") else "")
        + buttons(*actions)
    )
    return layout(title=f"Nová poptávka: {name}", eyebrow="Nová poptávka",
                  preheader=f"{service_name} · {addr} · {phone}", body=body)


def admin_contact(name: str, email: str, phone: str, message: str,
                  company: Optional[str] = None, ico: Optional[str] = None) -> str:
    body = (
        details([("Jméno", esc(name)),
                 *company_rows(company, ico),
                 ("E-mail", f'<a href="mailto:{esc(email)}" style="color:{GREEN};">{esc(email)}</a>' if email else None),
                 ("Telefon", esc(phone) or None)], "Od")
        + note(esc(message).replace("\n", "<br>"), "gray")
        + buttons(*([button("Odpovědět e-mailem", f"mailto:{email}?subject={quote('Re: Váš dotaz – SeknuTo.cz')}")] if email else []),
                  *([button("WhatsApp", f"https://wa.me/{wa_number(phone)}", "#128C7E")] if phone else []))
    )
    return layout(title=f"Zpráva od {name}", eyebrow="Kontaktní formulář",
                  preheader=str(message or "")[:120], body=body)
