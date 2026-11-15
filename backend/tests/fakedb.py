"""Minimal in-memory stand-in for the Motor database used by server.py.

Covers only what the tests need: find / find_one / insert_one / count_documents
with simple equality filters and an optional projection that drops `_id`.
"""
import copy


def _matches(doc, query):
    return all(doc.get(k) == v for k, v in (query or {}).items())


def _project(doc, projection):
    doc = copy.deepcopy(doc)
    if projection and projection.get("_id") == 0:
        doc.pop("_id", None)
    return doc


class FakeCursor:
    def __init__(self, docs):
        self._docs = docs

    def sort(self, *args, **kwargs):
        return self

    def skip(self, n):
        self._docs = self._docs[n:]
        return self

    def limit(self, n):
        self._docs = self._docs[:n]
        return self

    async def to_list(self, length=None):
        return self._docs if length is None else self._docs[:length]


class FakeCollection:
    def __init__(self):
        self.docs = []

    def find(self, query=None, projection=None):
        return FakeCursor([_project(d, projection) for d in self.docs if _matches(d, query)])

    async def find_one(self, query=None, projection=None):
        for d in self.docs:
            if _matches(d, query):
                return _project(d, projection)
        return None

    async def insert_one(self, doc):
        doc.setdefault("_id", len(self.docs) + 1)
        self.docs.append(copy.deepcopy(doc))

    async def count_documents(self, query=None):
        return sum(1 for d in self.docs if _matches(d, query))


class FakeDb:
    def __init__(self):
        self._collections = {}

    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        return self._collections.setdefault(name, FakeCollection())
