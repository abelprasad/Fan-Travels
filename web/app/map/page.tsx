// app/map/page.tsx
export default function MapPage() {
  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: 16 }}>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>Map</h1>
      <p style={{ color: "#555", marginBottom: 16 }}>
        Here we’ll embed the interactive map and GPS check-in features.
      </p>

      <div
        style={{
          height: 480,
          border: "1px dashed #bbb",
          borderRadius: 12,
          display: "grid",
          placeItems: "center",
          color: "#777"
        }}
      >
        Map placeholder (Mapbox/Leaflet goes here)
      </div>
    </main>
  );
}
