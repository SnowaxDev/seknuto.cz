"""HTTP endpointy rozšířené administrace (/api/admin/...)."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Callable

from fastapi import APIRouter, HTTPException, Request

from . import geo, jobs
from .geocoder import fill_missing, provider as geocoder_provider
from .insights import PERIODS, compute_insights

BOOKING_FIELDS_FOR_INSIGHTS = {
    "_id": 0, "id": 1, "service": 1, "status": 1, "created_at": 1, "updated_at": 1, "completed_at": 1,
    "final_price": 1, "estimated_price": 1, "customer_name": 1, "customer_phone": 1, "customer_email": 1,
    "property_address": 1, "scheduled_date": 1, "scheduled_time": 1, "work_logs": 1, "costs": 1,
    "attribution": 1, "source": 1, "conversions": 1, "geo": 1,
}


def make_router(db, verify_admin: Callable, service_names: dict, json_safe: Callable) -> APIRouter:
    router = APIRouter(prefix="/admin")

    async def _booking(booking_id: str) -> dict:
        b = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
        if not b:
            raise HTTPException(status_code=404, detail="Zakázka nenalezena")
        return b

    async def _job_response(booking_id: str) -> dict:
        b = await _booking(booking_id)
        return json_safe({
            "id": b["id"],
            "scheduled_date": b.get("scheduled_date"),
            "scheduled_time": b.get("scheduled_time") or "",
            "work_logs": b.get("work_logs") or [],
            "costs": b.get("costs") or [],
            "metrics": jobs.job_metrics(b),
        })

    # ─── Evidence práce ─────────────────────────────────────────────────────
    @router.get("/bookings/{booking_id}/job")
    async def get_job(booking_id: str, request: Request):
        await verify_admin(request)
        return await _job_response(booking_id)

    @router.patch("/bookings/{booking_id}/schedule")
    async def set_schedule(booking_id: str, request: Request):
        await verify_admin(request)
        body = await request.json()
        raw = body.get("scheduled_date")
        day = jobs.parse_day(raw)
        if raw and not day:
            raise HTTPException(status_code=400, detail="Neplatné datum")
        await _booking(booking_id)
        await db.bookings.update_one({"id": booking_id}, {"$set": {
            "scheduled_date": day,
            "scheduled_time": str(body.get("scheduled_time") or "").strip()[:20],
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }})
        return await _job_response(booking_id)

    @router.post("/bookings/{booking_id}/work-logs")
    async def add_work_log(booking_id: str, request: Request):
        await verify_admin(request)
        try:
            log = jobs.make_work_log(await request.json())
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        await _booking(booking_id)
        await db.bookings.update_one({"id": booking_id}, {"$push": {"work_logs": log}})
        return await _job_response(booking_id)

    @router.delete("/bookings/{booking_id}/work-logs/{log_id}")
    async def delete_work_log(booking_id: str, log_id: str, request: Request):
        await verify_admin(request)
        await _booking(booking_id)
        await db.bookings.update_one({"id": booking_id}, {"$pull": {"work_logs": {"id": log_id}}})
        return await _job_response(booking_id)

    @router.post("/bookings/{booking_id}/costs")
    async def add_cost(booking_id: str, request: Request):
        await verify_admin(request)
        try:
            cost = jobs.make_cost(await request.json())
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        await _booking(booking_id)
        await db.bookings.update_one({"id": booking_id}, {"$push": {"costs": cost}})
        return await _job_response(booking_id)

    @router.delete("/bookings/{booking_id}/costs/{cost_id}")
    async def delete_cost(booking_id: str, cost_id: str, request: Request):
        await verify_admin(request)
        await _booking(booking_id)
        await db.bookings.update_one({"id": booking_id}, {"$pull": {"costs": {"id": cost_id}}})
        return await _job_response(booking_id)

    @router.get("/cost-categories")
    async def cost_categories(request: Request):
        await verify_admin(request)
        return jobs.COST_CATEGORIES

    # ─── Přehled ────────────────────────────────────────────────────────────
    @router.get("/insights")
    async def insights(request: Request, period: str = "month"):
        await verify_admin(request)
        if period not in PERIODS:
            raise HTTPException(status_code=400, detail="Neznámé období")
        bookings = await db.bookings.find({}, BOOKING_FIELDS_FOR_INSIGHTS).to_list(10000)
        messages = await db.contact_messages.find({}, {"_id": 0, "status": 1}).to_list(5000)
        return json_safe(compute_insights(bookings, messages, period, service_names=service_names))

    # ─── Mapa ───────────────────────────────────────────────────────────────
    @router.get("/map")
    async def map_data(request: Request):
        await verify_admin(request)
        bookings = await db.bookings.find({}, {
            "_id": 0, "id": 1, "status": 1, "service": 1, "customer_name": 1, "property_address": 1,
            "final_price": 1, "estimated_price": 1, "created_at": 1, "geo": 1}).to_list(10000)
        clients = await db.clients.find({}, {"_id": 0, "id": 1, "name": 1, "address": 1, "geo": 1}).to_list(10000)
        points = geo.map_points(bookings, clients, jobs.revenue_of)
        for p in points:
            p["service_label"] = service_names.get(p.get("service"), p.get("service") or "")
        missing = (sum(1 for b in bookings if b.get("property_address") and not b.get("geo"))
                   + sum(1 for c in clients if c.get("address") and not c.get("geo")))
        failed = [
            {"type": "booking", "id": b["id"], "name": b.get("customer_name"), "address": b.get("property_address")}
            for b in bookings if (b.get("geo") or {}).get("failed")
        ] + [
            {"type": "client", "id": c["id"], "name": c.get("name"), "address": c.get("address")}
            for c in clients if (c.get("geo") or {}).get("failed")
        ]
        return json_safe({
            "home": geo.HOME, "radius_km": geo.SERVICE_RADIUS_KM, "points": points,
            **geo.city_stats(points), "missing": missing, "failed": failed[:100],
            "provider": geocoder_provider(),
        })

    @router.post("/geo/refresh")
    async def geo_refresh(request: Request):
        await verify_admin(request)
        return await fill_missing(db)

    @router.patch("/geo/{kind}/{item_id}")
    async def geo_manual(kind: str, item_id: str, request: Request):
        """Ruční poloha – po přetažení špendlíku, nebo když geokodér adresu nenašel."""
        await verify_admin(request)
        coll = {"booking": "bookings", "client": "clients"}.get(kind)
        if not coll:
            raise HTTPException(status_code=404, detail="Neznámý typ")
        body = await request.json()
        if body.get("reset"):
            await db[coll].update_one({"id": item_id}, {"$unset": {"geo": ""}})
            return {"success": True}
        if not geo.valid_point(body.get("lat"), body.get("lng")):
            raise HTTPException(status_code=400, detail="Poloha musí být v Česku")
        doc = await db[coll].find_one({"id": item_id}, {"_id": 0, "geo": 1})
        if doc is None:
            raise HTTPException(status_code=404, detail="Nenalezeno")
        city = str(body.get("city") or (doc.get("geo") or {}).get("city") or "").strip()[:80]
        await db[coll].update_one({"id": item_id}, {"$set": {"geo": {
            "lat": float(body["lat"]), "lng": float(body["lng"]), "city": city, "source": "manual",
            "at": datetime.now(timezone.utc).isoformat()}}})
        return {"success": True}

    return router
