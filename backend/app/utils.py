import math
from typing import List, Tuple

def haversine_km(a: Tuple[float, float], b: Tuple[float, float]) -> float:
    R = 6371.0088
    lat1, lon1 = map(math.radians, a)
    lat2, lon2 = map(math.radians, b)
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    h = math.sin(dlat/2)**2 + math.cos(lat1)*math.cos(lat2)*math.sin(dlon/2)**2
    return 2 * R * math.asin(math.sqrt(h))

def total_and_segments(points: List[Tuple[float, float]]):
    segs = []
    for i in range(len(points)-1):
        segs.append(haversine_km(points[i], points[i+1]))
    return sum(segs), segs

def bbox(points: List[Tuple[float, float]]):
    lats = [p[0] for p in points]
    lngs = [p[1] for p in points]
    return [min(lngs), min(lats), max(lngs), max(lats)]

def centroid(points: List[Tuple[float, float]]):
    lats = [p[0] for p in points]
    lngs = [p[1] for p in points]
    return {"lat": sum(lats)/len(lats), "lng": sum(lngs)/len(lngs)}
