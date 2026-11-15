import asyncio
import re

from blog_seed import ARTICLES, seed_blog_posts
from tests.fakedb import FakeDb


def run(coro):
    return asyncio.run(coro)


def test_vlozi_clanky_jen_jednou():
    db = FakeDb()
    added = run(seed_blog_posts(db))
    assert added == [a["slug"] for a in ARTICLES]
    assert len(db.blog_posts.docs) == len(ARTICLES)
    # Druhý start nic nepřidá
    assert run(seed_blog_posts(db)) == []
    assert len(db.blog_posts.docs) == len(ARTICLES)


def test_smazany_clanek_se_nevrati():
    db = FakeDb()
    run(seed_blog_posts(db))
    db.blog_posts.docs = [d for d in db.blog_posts.docs if d["slug"] != ARTICLES[0]["slug"]]
    assert run(seed_blog_posts(db)) == []
    assert all(d["slug"] != ARTICLES[0]["slug"] for d in db.blog_posts.docs)


def test_existujici_slug_neprepise():
    slug = ARTICLES[0]["slug"]
    db = FakeDb(blog_posts=[{"id": "x", "slug": slug, "title": "Vlastní", "published": True}])
    run(seed_blog_posts(db))
    mine = [d for d in db.blog_posts.docs if d["slug"] == slug]
    assert len(mine) == 1 and mine[0]["title"] == "Vlastní"


def test_clanky_bez_cen_a_s_odkazy_na_sluzby():
    for a in ARTICLES:
        text = a["title"] + a["excerpt"] + a["content"]
        assert not re.search(r"\d[\d\s.,–-]*\s*Kč", text), a["slug"]
        assert '<a href="/' in a["content"], a["slug"]
        assert len(re.sub(r"<[^>]+>", " ", a["content"]).split()) >= 300, a["slug"]
        assert re.fullmatch(r"[a-z0-9-]+", a["slug"])


def test_drafty_se_vlozi_skryte():
    # Články z auditu 11/2026 čekají na schválení majitele – na webu nesmí být vidět
    db = FakeDb()
    run(seed_blog_posts(db))
    drafts = [a["slug"] for a in ARTICLES if a.get("published") is False]
    assert drafts, "čekal jsem aspoň jeden draft"
    for d in db.blog_posts.docs:
        assert d["published"] is (d["slug"] not in drafts)
