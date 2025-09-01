from typing import List, Optional
from pydantic import BaseModel, Field, validator

class Waypoint(BaseModel):
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    name: Optional[str] = None

class RouteIn(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    waypoints: List[Waypoint]

    @validator("waypoints")
    def at_least_two(cls, v):
        if len(v) < 2:
            raise ValueError("Provide at least two waypoints.")
        return v

class RouteSaved(BaseModel):
    route_id: str
    name: Optional[str] = None

class RouteAnalytics(BaseModel):
    total_distance_km: float
    segment_distances_km: List[float]
    estimated_time_min: float
    bbox: list  # [minLng, minLat, maxLng, maxLat]
    centroid: dict  # {lat, lng}
