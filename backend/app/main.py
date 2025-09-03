import os, uuid
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from typing import Dict
from .schemas import RouteIn, RouteSaved, RouteAnalytics
from .utils import total_and_segments, bbox, centroid, fetch_route_from_ors

load_dotenv()

APP_NAME = os.getenv("APP_NAME", "MultiStop Route Planner")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app = FastAPI(title=APP_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in ALLOWED_ORIGINS],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store (swap with DB later)
ROUTES: Dict[str, dict] = {}


# -------------------------
# Save a route (basic info)
# -------------------------
@app.post("/api/routes", response_model=RouteSaved)
def save_route(payload: RouteIn):
    coords = [(wp.lat, wp.lng) for wp in payload.waypoints]
    total_km, segs = total_and_segments(coords)
    rid = str(uuid.uuid4())

    ROUTES[rid] = {
        "name": payload.name,
        "description": payload.description,
        "waypoints": [wp.dict() for wp in payload.waypoints],
        "analytics": {
            "total_distance_km": round(total_km, 3),
            "segment_distances_km": [round(s, 3) for s in segs],
        },
    }
    return {"route_id": rid, "name": payload.name}


# -------------------------
# Analyze a route (straight-line heuristic)
# -------------------------
@app.post("/api/routes/analyze", response_model=RouteAnalytics)
def analyze_route(payload: RouteIn):
    pts = [(wp.lat, wp.lng) for wp in payload.waypoints]
    total_km, segs = total_and_segments(pts)
    avg_speed_kmh = 40.0  # simple heuristic
    eta_min = (total_km / avg_speed_kmh) * 60.0
    return {
        "total_distance_km": round(total_km, 3),
        "segment_distances_km": [round(s, 3) for s in segs],
        "estimated_time_min": round(eta_min, 1),
        "bbox": bbox(pts),
        "centroid": centroid(pts),
    }


# -------------------------
# Export route as GeoJSON
# -------------------------
@app.get("/api/routes/export")
def export_route(route_id: str = Query(...)):
    data = ROUTES.get(route_id)
    if not data:
        raise HTTPException(status_code=404, detail="route_id not found")

    points = data["waypoints"]
    line_coords = [[p["lng"], p["lat"]] for p in points]

    features = [
        {
            "type": "Feature",
            "geometry": {"type": "LineString", "coordinates": line_coords},
            "properties": {"name": data.get("name"), "description": data.get("description")},
        }
    ] + [
        {
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [p["lng"], p["lat"]]},
            "properties": {"name": p.get("name")},
        }
        for p in points
    ]

    fc = {"type": "FeatureCollection", "features": features, "metadata": data["analytics"]}
    return JSONResponse(content=fc, media_type="application/geo+json")


# -------------------------
# 🚀 New: Get real ORS route
# -------------------------
@app.post("/api/routes/ors")
def ors_route(payload: RouteIn):
    try:
        geojson = fetch_route_from_ors([wp.dict() for wp in payload.waypoints])
        return JSONResponse(content=geojson, media_type="application/geo+json")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
