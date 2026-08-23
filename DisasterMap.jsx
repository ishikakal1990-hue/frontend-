import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { findNearestByType } from "./distance";
import facilitiesData from "./facilities.json";

const DELHI_CENTER = [28.6139, 77.2090];
const DELHI_BOUNDS = [
  [28.40, 76.83],
  [28.88, 77.35],
];

const TYPE_COLORS = {
  Hospital: "#dc2626",
  "Police Station": "#2563eb",
  "Fire Station": "#ea580c",
};

function makePinIcon(color) {
  return new L.Icon({
    iconUrl: "data:image/svg+xml," + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="1.5">
        <circle cx="12" cy="12" r="9"/>
      </svg>`),
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
}

const incidentIcon = new L.Icon({
  iconUrl: "data:image/svg+xml," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="#111827" stroke="white" stroke-width="1.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>`),
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -30],
});

function ClickCapture({ onMark }) {
  useMapEvents({
    click(e) {
      onMark({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function DisasterMap() {
  const [incidentPoint, setIncidentPoint] = useState(null);
  const [resultsByType, setResultsByType] = useState(null);

  const handleMark = (point) => {
    setIncidentPoint(point);
    const nearest = findNearestByType(facilitiesData, point, 3);
    setResultsByType(nearest);
  };

  return (
    <div style={{ display: "flex", gap: "16px", height: "600px", width: "100%" }}>
      <div style={{ flex: 1, position: "relative", borderRadius: "16px", overflow: "hidden" }}>
        {!incidentPoint && (
          <div style={{
            position: "absolute", zIndex: 1000, top: 12, left: "50%", transform: "translateX(-50%)",
            background: "rgba(17,24,39,0.9)", color: "white", fontSize: "12px",
            padding: "6px 12px", borderRadius: "8px",
          }}>
            Click anywhere on the map to mark the disaster location
          </div>
        )}

        <MapContainer
               center={DELHI_CENTER}
               zoom={11}
               minZoom={10}
               maxZoom={16}
               maxBounds={DELHI_BOUNDS}
               maxBoundsViscosity={1.0}
              scrollWheelZoom={true}
              style={{ height: "100%", width: "100%", minHeight: "600px" }}
    key="delhi-map"
>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <ClickCapture onMark={handleMark} />

          {incidentPoint && (
            <Marker position={[incidentPoint.lat, incidentPoint.lng]} icon={incidentIcon}>
              <Popup>Disaster location</Popup>
            </Marker>
          )}

          {resultsByType &&
            Object.entries(resultsByType).map(([type, facilities]) =>
              facilities.map((f, i) => (
                <div key={`${type}-${i}`}>
                  <Marker position={[f.lat, f.lng]} icon={makePinIcon(TYPE_COLORS[type] || "#111827")}>
                    <Popup>
                      <strong>{f.name}</strong><br />
                      {f.type} &middot; {f.distanceKm} km away
                    </Popup>
                  </Marker>
                  <Polyline
                    positions={[[incidentPoint.lat, incidentPoint.lng], [f.lat, f.lng]]}
                    pathOptions={{ color: TYPE_COLORS[type] || "#111827", weight: 2, dashArray: "6 6" }}
                  />
                </div>
              ))
            )}
        </MapContainer>
      </div>

      <div style={{ width: "300px", background: "white", borderRadius: "16px", padding: "16px", overflowY: "auto", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}>
        <h3 style={{ fontWeight: "bold", fontSize: "18px", marginBottom: "8px" }}>Nearest Response Units</h3>
        {!resultsByType && (
          <p style={{ fontSize: "14px", color: "#6b7280" }}>
            Mark a location on the map to see the 3 nearest hospitals, police stations, and fire stations.
          </p>
        )}
        {resultsByType &&
          Object.entries(resultsByType).map(([type, facilities]) => (
            <div key={type} style={{ marginBottom: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: TYPE_COLORS[type] || "#111827" }} />
                <h4 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em" }}>{type}</h4>
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {facilities.map((f, i) => (
                  <li key={i} style={{
                    display: "flex", justifyContent: "space-between", background: "#f9fafb",
                    borderRadius: "8px", padding: "8px 12px", fontSize: "14px", marginBottom: "6px",
                  }}>
                    <span>{f.name}</span>
                    <span style={{ color: "#6b7280", fontFamily: "monospace", fontSize: "12px" }}>{f.distanceKm} km</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
}