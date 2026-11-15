"""Galerie nesmí vracet base64 fotky (JSON a HTML /nase-prace měly ~15 MB).

Spuštění:  MONGO_URL=mongodb://localhost DB_NAME=test pytest backend/tests
"""
import asyncio
import copy
import os

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test")

import server  # noqa: E402
from pymongo.errors import OperationFailure  # noqa: E402

B64 = "data:image/jpeg;base64," + "A" * 5000

PROJECTS = [
    {"id": "p1", "slug": "tuje-dvur", "title": "Túje", "published": True, "created_at": "2026-09-01",
     "before_image": B64, "after_image": B64, "before_images": [B64], "after_images": [B64, B64]},
    # starší projekt: fotka jen v jednom poli
    {"id": "p2", "slug": "stary", "title": "Starý", "published": True, "created_at": "2026-01-01",
     "before_image": B64, "after_image": B64},
]


class FakeCursor:
    def __init__(self, docs):
        self.docs = docs

    async def to_list(self, n):
        return [copy.deepcopy(d) for d in self.docs[:n]]


class FakeGallery:
    def aggregate(self, pipeline):
        raise OperationFailure("aggregate není k dispozici")  # testujeme záložní větev

    def find(self, flt, proj=None):
        return FakeCursor(PROJECTS)

    async def find_one(self, flt, proj=None):
        ids = {c.get("id") or c.get("slug") for c in flt.get("$or", [])}
        for d in PROJECTS:
            if d["id"] in ids or d["slug"] in ids:
                doc = copy.deepcopy(d)
                if proj and any(isinstance(v, dict) for v in proj.values()):
                    field, spec = next((k, v) for k, v in proj.items() if isinstance(v, dict))
                    start, n = spec["$slice"]
                    return {field: (doc.get(field) or [])[start:start + n]}
                if proj and set(proj) - {"_id"} and all(v == 1 for k, v in proj.items() if k != "_id"):
                    return {k: doc.get(k) for k in proj if k != "_id"}
                return doc
        return None


class FakeRequest:
    headers = {}
    base_url = "https://api.test/"
    url = type("U", (), {"scheme": "https", "netloc": "api.test"})()


def _run(coro):
    return asyncio.run(coro)


def test_seznam_neobsahuje_base64(monkeypatch):
    monkeypatch.setattr(server.db, "gallery_projects", FakeGallery(), raising=False)
    monkeypatch.setattr(server, "_public_base_url", lambda r: "https://api.test")
    out = _run(server.list_gallery_projects(FakeRequest()))
    assert "data:image" not in str(out)
    stary = next(p for p in out if p["id"] == "p2")
    assert stary["before_images"] == ["https://api.test/api/gallery/projects/p2/image/before/0?w=1000"]
    assert "before_image" not in stary


def test_detail_neobsahuje_base64(monkeypatch):
    monkeypatch.setattr(server.db, "gallery_projects", FakeGallery(), raising=False)
    monkeypatch.setattr(server, "_public_base_url", lambda r: "https://api.test")
    out = _run(server.get_gallery_project("stary", FakeRequest()))
    assert "data:image" not in str(out)
    assert out["after_images"] == ["https://api.test/api/gallery/projects/p2/image/after/0?w=1600"]


def test_obrazek_stareho_projektu_z_jednoho_pole(monkeypatch):
    monkeypatch.setattr(server.db, "gallery_projects", FakeGallery(), raising=False)
    data, mime = _run(server._render_gallery_image("p2", "before_images", 0, 0))
    assert mime == "image/jpeg" and len(data) > 0


class _Req:
    def __init__(self, base):
        self.base_url = base


def test_verejna_url_vzdy_https(monkeypatch):
    monkeypatch.delenv("PUBLIC_BACKEND_URL", raising=False)
    assert server._public_base_url(_Req("http://konecnaweb.onrender.com/")) == "https://konecnaweb.onrender.com"
    monkeypatch.setenv("PUBLIC_BACKEND_URL", "http://konecnaweb.onrender.com/")
    assert server._public_base_url(_Req("http://x/")) == "https://konecnaweb.onrender.com"


def test_lokalni_url_zustava_http(monkeypatch):
    monkeypatch.delenv("PUBLIC_BACKEND_URL", raising=False)
    assert server._public_base_url(_Req("http://localhost:8001/")) == "http://localhost:8001"
    assert server._public_base_url(_Req("http://127.0.0.1:8001/")) == "http://127.0.0.1:8001"
