export type Waypoint = {
  lat: number;
  lng: number;
  name?: string;
};

export type RouteIn = {
  name?: string;
  description?: string;
  waypoints: Waypoint[];
};

// Local haversine util (km)
export const haversineKm = (a: Waypoint, b: Waypoint) => {
  const R = 6371.0088;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat), lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
