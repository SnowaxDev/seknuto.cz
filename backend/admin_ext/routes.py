"""HTTP endpointy rozšířené administrace (/api/admin/...)."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Callable

from fastapi import APIRouter, HTTPException, Request

from . import ai, geo, jobs
from .geocoder import count_pending, fill_missing, provider as geocoder_provider
from .insights import PERIODS, compute_insights

BOOKING_FIELDS_FOR_INSIGHTS = {
    "_id": 0, "id": 1, "service": 1, "status": 1, "created_at": 1, "updated_at": 1, "completed_at": 1,
    "final_price": 1, "estimated_price": 1, "customer_name": 1, "customer_phone": 1, "customer_email": 1,
    "property_address": 1, "scheduled_date": 1, "scheduled_time": 1, "work_logs": 1, "costs": 1,
    "attribution": 1, "source": 1, "conversions": 1, "geo": 1,
}


def make_router(db, verify_admin: Callable, service_names: dict, json_safe: Callable,
                deps: dict | None = None, ai_client_factory: Callable | None = None) -> APIRouter:
    """deps: funkce ze server.py, které AI používá při potvrzení návrhu
    (upsert_client, apply_booking_status) – stejná cesta jako ruční úprava."""
    router = APIRouter(prefix="/admin")
    deps = deps or {}
    ai_client_factory = ai_client_factory or ai.make_client
    ai_state: dict = {}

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
        gallery = await db.gallery_projects.find(
            {"published": True}, {"_id": 0, "id": 1, "slug": 1, "title": 1, "location": 1, "category": 1, "geo": 1},
        ).to_list(1000)
        points = geo.map_points(bookings, clients, jobs.revenue_of, gallery)
        for p in points:
            if p["type"] != "gallery":
                p["service_label"] = service_names.get(p.get("service"), p.get("service") or "")
        missing = await count_pending(db)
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
            "approx": sum(1 for p in points if p.get("approx")),
        })

    @router.post("/geo/refresh")
    async def geo_refresh(request: Request):
        await verify_admin(request)
        return await fill_missing(db)

    @router.patch("/geo/{kind}/{item_id}")
    async def geo_manual(kind: str, item_id: str, request: Request):
        """Ruční poloha – po přetažení špendlíku, nebo když geokodér adresu nenašel."""
        await verify_admin(request)
        coll = {"booking": "bookings", "client": "clients", "gallery": "gallery_projects"}.get(kind)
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
            "at": datetime.now(timezone.utc).isoformat(), "v": 2}}})
        return {"success": True}

    # ─── AI asistent ────────────────────────────────────────────────────────
    def _ai_client():
        if "client" not in ai_state:
            ai_state["client"] = ai_client_factory()
        return ai_state["client"]

    @router.get("/ai/status")
    async def ai_status(request: Request):
        await verify_admin(request)
        return {"configured": ai.is_configured(), "model": ai.MODEL}

    @router.get("/ai/conversations")
    async def ai_conversations(request: Request):
        await verify_admin(request)
        rows = await db.ai_conversations.find({}, {"_id": 0, "id": 1, "title": 1, "updated_at": 1, "created_at": 1}) \
            .sort("updated_at", -1).to_list(30)
        return json_safe(rows)

    @router.get("/ai/conversations/{conversation_id}")
    async def ai_conversation(conversation_id: str, request: Request):
        await verify_admin(request)
        conv = await db.ai_conversations.find_one({"id": conversation_id}, {"_id": 0, "messages": 0})
        if not conv:
            raise HTTPException(status_code=404, detail="Konverzace nenalezena")
        ids = [pid for item in conv.get("ui", []) for pid in item.get("proposal_ids", [])]
        props = await db.ai_proposals.find({"id": {"$in": ids}}, {"_id": 0}).to_list(500) if ids else []
        return json_safe({**conv, "proposals": props})

    @router.post("/ai/chat")
    async def ai_chat(request: Request):
        await verify_admin(request)
        if not ai.is_configured():
            raise HTTPException(status_code=503, detail="AI není nastavená – chybí ANTHROPIC_API_KEY na serveru.")
        body = await request.json()
        text = str(body.get("message") or "").strip()
        if not text:
            raise HTTPException(status_code=400, detail="Napište zprávu.")
        if len(text) > 8000:
            raise HTTPException(status_code=400, detail="Zpráva je moc dlouhá (max. 8 000 znaků).")
        try:
            out = await ai.Assistant(db, _ai_client(), service_names).chat(body.get("conversation_id"), text)
        except Exception as e:
            import anthropic
            if isinstance(e, anthropic.RateLimitError):
                raise HTTPException(status_code=429, detail="AI je teď přetížená, zkuste to za chvíli.")
            if isinstance(e, anthropic.APIStatusError):
                import logging
                logging.getLogger(__name__).warning(f"AI chat error {e.status_code}: {e}")
                raise HTTPException(status_code=502, detail=ai.api_error_text(e))
            if isinstance(e, anthropic.APIConnectionError):
                raise HTTPException(status_code=502, detail="Nepodařilo se spojit s AI.")
            raise
        return json_safe(out)

    async def _proposal(pid: str) -> dict:
        p = await db.ai_proposals.find_one({"id": pid}, {"_id": 0})
        if not p:
            raise HTTPException(status_code=404, detail="Návrh nenalezen")
        if p["status"] != "pending":
            raise HTTPException(status_code=409, detail="Návrh už byl vyřízen.")
        return p

    @router.post("/ai/proposals/{pid}/apply")
    async def ai_apply(pid: str, request: Request):
        await verify_admin(request)
        p = await _proposal(pid)
        # Zámek proti dvojkliku: jen první požadavek návrh převezme
        claimed = await db.ai_proposals.update_one({"id": pid, "status": "pending"}, {"$set": {"status": "applying"}})
        if claimed.modified_count == 0:
            raise HTTPException(status_code=409, detail="Návrh už byl vyřízen.")
        try:
            result = await ai.apply_proposal(db, p, deps)
        except HTTPException as e:
            await db.ai_proposals.update_one({"id": pid}, {"$set": {"status": "pending"}})
            raise e
        except ValueError as e:
            await db.ai_proposals.update_one({"id": pid}, {"$set": {"status": "pending"}})
            raise HTTPException(status_code=400, detail=str(e))
        now = datetime.now(timezone.utc).isoformat()
        await db.ai_proposals.update_one({"id": pid}, {"$set": {"status": "applied", "applied_at": now, "result": result}})
        return json_safe({**p, "status": "applied", "applied_at": now, "result": result})

    @router.post("/ai/proposals/{pid}/reject")
    async def ai_reject(pid: str, request: Request):
        await verify_admin(request)
        p = await _proposal(pid)
        await db.ai_proposals.update_one({"id": pid}, {"$set": {"status": "rejected"}})
        return {**p, "status": "rejected"}

    return router
