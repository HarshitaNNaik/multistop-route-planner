import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.browser.print/dist/leaflet.browser.print.min.js"; // for export
import { Waypoint } from "../types";

interface MapProps {
  waypoints: Waypoint[];
  onAddWaypoint: (wp: Waypoint) => void;
}

const Map: React.FC<MapProps> = ({ waypoints, onAddWaypoint }) => {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const routeLayerRef = useRef<L.GeoJSON | null>(null);

  // Initialize map
  useEffect(() => {
    if (mapRef.current) return; // prevent double init

    const map = L.map("map").setView([20.5937, 78.9629], 5);
    mapRef.current = map;

    // Basemap
    L.tileLayer(
      `https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=${
        import.meta.env.VITE_MAPTILER_KEY
      }`,
      { attribution: "&copy; MapTiler & OpenStreetMap" }
    ).addTo(map);

    // Add print/export control
    // @ts-ignore (no types for this plugin)
    L.control.browserPrint({ title: "Export Map" }).addTo(map);

    // Click to add waypoint
    map.on("click", (e: L.LeafletMouseEvent) => {
      onAddWaypoint({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [onAddWaypoint]);

  // Update waypoints & route
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add new markers
    waypoints.forEach((wp) => {
      const marker = L.marker([wp.lat, wp.lng]).addTo(map);
      markersRef.current.push(marker);
    });

    // Remove old route layer
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    // Fetch and draw route if >=2 waypoints
    if (waypoints.length >= 2) {
      const coords = waypoints.map((wp) => `${wp.lng},${wp.lat}`).join(";");
      const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;

      fetch(url)
        .then((res) => res.json())
        .then((data) => {
          if (data.routes && data.routes.length > 0) {
            const routeGeoJSON = L.geoJSON(data.routes[0].geometry, {
              style: { color: "blue", weight: 4 },
            }).addTo(map);

            routeLayerRef.current = routeGeoJSON;

            // Zoom to route bounds
            map.fitBounds(routeGeoJSON.getBounds());
          }
        })
        .catch((err) => console.error("Routing error:", err));
    }
  }, [waypoints]);

  return <div id="map" style={{ width: "100%", height: "500px" }} />;
};

export default Map;
