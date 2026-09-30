"""HTTP endpointy rozšířené administrace (/api/admin/...)."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Callable

from fastapi import APIRouter, HTTPException, Request

from . import jobs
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

    return router
