import React, { useState } from "react";
import Map from "./components/Map";
import { Waypoint } from "./types";

export default function App() {
  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);

  const handleAddWaypoint = (wp: Waypoint) => {
    setWaypoints((prev) => [...prev, wp]);
  };

  const handleClear = () => setWaypoints([]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <header style={{ padding: 10, display: "flex", gap: 10 }}>
        <button onClick={handleClear}>Clear Route</button>
        <div style={{ marginLeft: "auto" }}>Waypoints: {waypoints.length}</div>
      </header>

      <Map waypoints={waypoints} onAddWaypoint={handleAddWaypoint} />
    </div>
  );
}
