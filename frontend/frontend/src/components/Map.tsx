import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Waypoint } from "../types";

interface MapProps {
  waypoints: Waypoint[];
  onAddWaypoint: (wp: Waypoint) => void;
}

const Map: React.FC<MapProps> = ({ waypoints, onAddWaypoint }) => {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (mapRef.current) return; // prevent double initialization

    const map = L.map("map").setView([20.5937, 78.9629], 5);
    mapRef.current = map;

    // Add tile layer
    L.tileLayer(
      `https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=${import.meta.env.VITE_MAPTILER_KEY}`,
      { attribution: "&copy; MapTiler & OpenStreetMap" }
    ).addTo(map);

    // Click to add waypoint
    map.on("click", (e: L.LeafletMouseEvent) => {
      onAddWaypoint({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [onAddWaypoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove existing markers safely
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add new markers
    waypoints.forEach((wp) => {
      const marker = L.marker([wp.lat, wp.lng]).addTo(map);
      markersRef.current.push(marker);
    });

    // Remove old polylines safely
    map.eachLayer((layer) => {
      if (layer instanceof L.Polyline && !(layer instanceof L.Marker)) {
        map.removeLayer(layer);
      }
    });

    // Draw new polyline
    if (waypoints.length >= 2) {
      const latlngs = waypoints.map((wp) => [wp.lat, wp.lng] as [number, number]);
      L.polyline(latlngs, { color: "blue" }).addTo(map);
    }
  }, [waypoints]);

  return <div id="map" style={{ width: "100%", height: "500px" }} />;
};

export default Map;
