"""Evidence práce a výpočty přehledu (admin_ext) – čisté funkce, bez databáze."""
from datetime import datetime, timezone

import pytest

from admin_ext import jobs
from admin_ext.insights import compute_insights, lead_source, period_range, previous_range

NOW = datetime(2026, 9, 30, 12, 0, tzinfo=timezone.utc)


def booking(**kw):
    base = {"id": kw.pop("id", "b"), "service": "lawn_mowing", "status": "pending",
            "created_at": "2026-09-10T10:00:00+00:00"}
    base.update(kw)
    return base


# ─── Evidence práce ──────────────────────────────────────────────────────────

def test_zaznam_prace_validuje_a_prevede_carku():
    log = jobs.make_work_log({"date": "2026-09-12", "hours": "3,5", "workers": "2", "note": " sekání "})
    assert log["hours"] == 3.5 and log["workers"] == 2 and log["note"] == "sekání"


@pytest.mark.parametrize("data, msg", [
    ({"hours": 2}, "datum"),
    ({"date": "2026-09-12", "hours": 0}, "Hodiny"),
    ({"date": "2026-09-12", "hours": 25}, "Hodiny"),
    ({"date": "2026-09-12", "hours": 2, "workers": 0}, "lidí"),
    ({"date": "nevím", "hours": 2}, "datum"),
])
def test_zaznam_prace_odmitne_nesmysly(data, msg):
    with pytest.raises(ValueError, match=msg):
        jobs.make_work_log(data)


def test_naklad_kategorie_a_castka():
    c = jobs.make_cost({"amount": "1 250", "category": "dump"})
    assert c["amount"] == 1250 and c["label"] == "Skládka / odvoz"
    assert jobs.make_cost({"amount": 10, "category": "hack"})["category"] == "other"
    with pytest.raises(ValueError):
        jobs.make_cost({"amount": -5})


def test_vynosnost_na_clovekohodinu():
    b = booking(status="completed", final_price=6000,
                work_logs=[{"date": "2026-09-12", "hours": 3, "workers": 2},
                           {"date": "2026-09-13", "hours": 2, "workers": 1}],
                costs=[{"amount": 800}])
    m = jobs.job_metrics(b)
    assert m["man_hours"] == 8 and m["hours"] == 5 and m["days"] == 2
    assert m["profit"] == 5200 and m["revenue_per_man_hour"] == 750 and m["profit_per_man_hour"] == 650


def test_den_zakazky_ma_prednost_posledni_den_prace():
    b = booking(scheduled_date="2026-09-01", work_logs=[{"date": "2026-09-03"}, {"date": "2026-09-05"}])
    assert jobs.job_day(b) == "2026-09-05"
    assert jobs.job_day(booking(scheduled_date="2026-09-01")) == "2026-09-01"


# ─── Přehled ─────────────────────────────────────────────────────────────────

def test_obdobi_a_predchozi_obdobi():
    start, end = period_range("month", NOW.date())
    assert (start.isoformat(), end.isoformat()) == ("2026-09-01", "2026-09-30")
    ps, pe = previous_range(start, end)
    assert (ps.isoformat(), pe.isoformat()) == ("2026-08-02", "2026-08-31")
    assert previous_range(None, end) is None


def test_zdroj_poptavky():
    assert lead_source({"attribution": {"gclid": "x"}}) == "Google Ads"
    assert lead_source({"attribution": {"utm_source": "facebook"}}) == "Facebook"
    assert lead_source({"source": "admin"}) == "Zadáno ručně"
    assert lead_source({}) == "Web (přímo / neznámo)"
    # Organika podle domény, odkud návštěvník přišel
    assert lead_source({"attribution": {"referrer": "www.firmy.cz"}}) == "Firmy.cz"
    assert lead_source({"attribution": {"referrer": "www.google.com"}}) == "Google (organicky)"
    assert lead_source({"attribution": {"referrer": "search.seznam.cz"}}) == "Seznam (organicky)"
    # gclid má přednost před doménou (proklik z reklamy přichází z google.com)
    assert lead_source({"attribution": {"gclid": "x", "referrer": "www.google.com"}}) == "Google Ads"


def test_prehled_kpi_srovnani_a_upozorneni():
    bookings = [
        booking(id="1", status="completed", final_price=4000, customer_phone="730 111 222",
                work_logs=[{"date": "2026-09-15", "hours": 4, "workers": 1}]),
        booking(id="2", status="completed", final_price=2000, customer_phone="730111222",
                created_at="2026-09-02T08:00:00+00:00", completed_at="2026-09-20T08:00:00+00:00"),
        booking(id="3", status="cancelled"),
        booking(id="4", status="pending", created_at="2026-09-25T08:00:00+00:00"),
        booking(id="5", status="confirmed", scheduled_date="2026-10-03", scheduled_time="8:00"),
        booking(id="6", status="completed", final_price=1000, created_at="2026-08-10T08:00:00+00:00",
                completed_at="2026-08-12T08:00:00+00:00"),
    ]
    out = compute_insights(bookings, [{"status": "new"}], "month", now=NOW,
                           service_names={"lawn_mowing": "Sekání trávy"})
    k = out["kpis"]
    assert k["completed"] == 2 and k["revenue"] == 6000 and k["avg_order"] == 3000
    assert k["leads"] == 5 and k["win_rate"] == pytest.approx(66.7)
    assert k["revenue_per_man_hour"] == 1000  # jen zakázka s hodinami: 4000 / 4
    assert out["deltas"]["revenue"] == 500.0  # 6000 vs 1000 v srpnu
    assert out["agenda"][0]["id"] == "5"
    kinds = {a["kind"] for a in out["alerts"]}
    assert {"stale_pending", "no_logs", "new_messages"} <= kinds
    assert out["customers"]["repeat"] == 1  # stejné číslo s mezerami i bez
    assert out["services"][0]["label"] == "Sekání trávy"
    assert len(out["monthly"]) == 12 and out["monthly"][-1]["revenue"] == 6000


def test_upozorneni_ceskym_sklonovanim():
    one = compute_insights([booking(id="x", created_at="2026-09-25T08:00:00+00:00")], [], "month", now=NOW)
    assert one["alerts"][0]["text"].startswith("1 poptávka čeká na reakci")
    assert "(nejstarší 5 dní)" in one["alerts"][0]["text"]
    three = compute_insights([booking(id=str(i), created_at="2026-09-28T08:00:00+00:00") for i in range(3)], [], "month", now=NOW)
    assert three["alerts"][0]["text"].startswith("3 poptávky čekají")
    assert "(nejstarší 2 dny)" in three["alerts"][0]["text"]


def test_stara_dokoncena_zakazka_se_pocita_podle_posledni_upravy():
    b = booking(status="completed", created_at="2026-05-02T08:00:00+00:00", updated_at="2026-06-20T08:00:00+00:00")
    assert jobs.job_day(b) == "2026-06-20"
    pending = booking(status="pending", created_at="2026-05-02T08:00:00+00:00", updated_at="2026-06-20T08:00:00+00:00")
    assert jobs.job_day(pending) == "2026-05-02"
