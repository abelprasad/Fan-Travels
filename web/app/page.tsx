import { fetchSites } from "../lib/api";

export default async function HomePage() {
  const sites = await fetchSites();

  return (
    <div>
      <h1 style={{ fontSize: 24, margin: "12px 0" }}>UNESCO Sites</h1>
      {sites.length === 0 ? (
        <p>No sites yet. Try <a href="/add">adding one</a>.</p>
      ) : (
        <ul style={{ display: "grid", gap: 12, padding: 0, listStyle: "none" }}>
          {sites.map((s) => (
            <li key={s.id} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
              <div style={{ fontWeight: 600 }}>{s.name}</div>
              <div style={{ color: "#666", fontSize: 14 }}>{s.country}</div>
              <div style={{ color: "#888", fontSize: 12 }}>({s.lat.toFixed(3)}, {s.lng.toFixed(3)})</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
