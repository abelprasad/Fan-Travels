// web/components/GpsMap.jsx
"use client";

import React, { useEffect, useState } from "react";

// Leaflet CSS + icon fix (kept local to this component)
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";

function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, 13, { duration: 0.8 });
  }, [center, map]);
  return null;
}

export default function GpsMap() {
  // Default center: NYC (change if you want)
  const [pos, setPos] = useState([40.7128, -74.006]);
  const [hasGPS, setHasGPS] = useState(false);

  const locateMe = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const c = [p.coords.latitude, p.coords.longitude];
        setPos(c);
        setHasGPS(true);
      },
      () => alert("Could not get your location.")
    );
  };

  return (
    <div style={{ width: "100%", maxWidth: 1000, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button
          onClick={locateMe}
          style={{
            padding: "8px 12px",
            borderRadius: 10,
            border: "1px solid #ddd",
            cursor: "pointer",
          }}
        >
          📍 Use my location
        </button>
      </div>

      <MapContainer
        center={pos}
        zoom={13}
        style={{ height: 420, width: "100%", borderRadius: 12 }}
        scrollWheelZoom
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyTo center={hasGPS ? pos : null} />
        <Marker position={pos}>
          <Popup>
            {hasGPS ? "You are here" : "Default view (tap 📍 to use GPS)"}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
