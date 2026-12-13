"""Minimální MongoDB v paměti pro testy (jen operace, které admin_ext používá)."""
import copy
import re


def _get(doc, path):
    for part in path.split("."):
        if not isinstance(doc, dict) or part not in doc:
            return None
        doc = doc[part]
    return doc


def _match_value(val, cond):
    if isinstance(cond, dict) and any(k.startswith("$") for k in cond):
        for op, arg in cond.items():
            if op == "$regex":
                flags = re.I if "i" in cond.get("$options", "") else 0
                if not isinstance(val, str) or not re.search(arg, val, flags):
                    return False
            elif op == "$options":
                continue
            elif op == "$in" and val not in arg:
                return False
            elif op == "$nin" and val in arg:
                return False
            elif op == "$gte" and not (val is not None and val >= arg):
                return False
            elif op == "$lte" and not (val is not None and val <= arg):
                return False
            elif op == "$lt" and not (val is not None and val < arg):
                return False
            elif op == "$gt" and not (val is not None and val > arg):
                return False
            elif op == "$exists" and (val is not None) != arg:
                return False
            elif op == "$ne" and val == arg:
                return False
        return True
    return val == cond


def matches(doc, flt):
    for key, cond in (flt or {}).items():
        if key == "$or":
            if not any(matches(doc, sub) for sub in cond):
                return False
        elif not _match_value(_get(doc, key), cond):
            return False
    return True


class Cursor:
    def __init__(self, docs):
        self.docs = docs

    def sort(self, key, direction=1):
        self.docs.sort(key=lambda d: (_get(d, key) or ""), reverse=direction == -1)
        return self

    def skip(self, n):
        self.docs = self.docs[n:]
        return self

    def limit(self, n):
        self.docs = self.docs[:n]
        return self

    async def to_list(self, n):
        return [copy.deepcopy(d) for d in self.docs[:n]]

    def __aiter__(self):
        self._it = iter(copy.deepcopy(self.docs))
        return self

    async def __anext__(self):
        try:
            return next(self._it)
        except StopIteration:
            raise StopAsyncIteration


class UpdateResult:
    def __init__(self, n):
        self.matched_count = n
        self.modified_count = n


class Collection:
    def __init__(self, docs=None):
        self.docs = [copy.deepcopy(d) for d in (docs or [])]

    def find(self, flt=None, proj=None):
        return Cursor([d for d in self.docs if matches(d, flt)])

    async def find_one(self, flt=None, proj=None):
        for d in self.docs:
            if matches(d, flt):
                return copy.deepcopy(d)
        return None

    async def find_one_and_delete(self, flt):
        for i, d in enumerate(self.docs):
            if matches(d, flt):
                return self.docs.pop(i)
        return None

    async def insert_one(self, doc):
        self.docs.append(copy.deepcopy(doc))

    async def replace_one(self, flt, doc, upsert=False):
        for i, d in enumerate(self.docs):
            if matches(d, flt):
                self.docs[i] = copy.deepcopy(doc)
                return UpdateResult(1)
        if upsert:
            self.docs.append(copy.deepcopy(doc))
        return UpdateResult(0)

    async def count_documents(self, flt=None):
        return sum(1 for d in self.docs if matches(d, flt))

    async def update_one(self, flt, ops, upsert=False):
        for d in self.docs:
            if matches(d, flt):
                for k, v in ops.get("$set", {}).items():
                    d[k] = v
                for k, v in ops.get("$inc", {}).items():
                    d[k] = (d.get(k) or 0) + v
                for k in ops.get("$unset", {}):
                    d.pop(k, None)
                for k, v in ops.get("$push", {}).items():
                    items = v["$each"] if isinstance(v, dict) and "$each" in v else [v]
                    d.setdefault(k, []).extend(copy.deepcopy(items))
                for k, v in ops.get("$pull", {}).items():
                    d[k] = [x for x in d.get(k, []) if not matches(x, v)]
                return UpdateResult(1)
        return UpdateResult(0)


class FakeDb:
    def __init__(self, **collections):
        self._c = {k: Collection(v) for k, v in collections.items()}

    def __getattr__(self, name):
        if name.startswith("_"):
            raise AttributeError(name)
        return self._c.setdefault(name, Collection())

    def __getitem__(self, name):
        return getattr(self, name)
