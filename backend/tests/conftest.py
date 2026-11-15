import os
import sys
from pathlib import Path

import pytest

# server.py reads these at import time; the real client is never used because
# tests swap `server.db` for a FakeDb.
os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "test_db")

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import server  # noqa: E402
from tests.fakedb import FakeDb  # noqa: E402


@pytest.fixture
def fake_db(monkeypatch):
    db = FakeDb()
    monkeypatch.setattr(server, "db", db)
    return db


@pytest.fixture
def client(fake_db):
    from fastapi.testclient import TestClient
    # No `with` block: skip the startup hook (it builds Mongo indexes).
    return TestClient(server.app)
