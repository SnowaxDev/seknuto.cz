"""Rozšíření administrace: evidence práce, přehled, mapa a AI asistent.

Výpočty jsou čisté funkce (bez databáze), aby šly testovat. Routery se
skládají v `make_router`, kterému server předá databázi a pomocné funkce –
tím se vyhneme kruhovému importu ze server.py.
"""
