// app/fandoms/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchFandomBySlug,
  fetchLocationsByFandom,
  type Fandom,
  type Site,
} from "../../../lib/api";

export default function FandomPage({ params }: { params: { id: string } }) {
  const slug = params.id;
  const [fandom, setFandom] = useState<Fandom | null>(null);
  const [locations, setLocations] = useState<Site[]>([]);
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    try {
      setErr(null);
      const f = await fetchFandomBySlug(slug);
      setFandom(f);
      const locs = await fetchLocationsByFandom(f.id, q);
      setLocations(locs);
    } catch (e: any) {
      setErr(e.message || "Failed to load fandom");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fandom) return;
    try {
      const locs = await fetchLocationsByFandom(fandom.id, q);
      setLocations(locs);
    } catch (e: any) {
      setErr(e.message || "Failed to search");
    }
  };

  if (err) return <div style={{ padding: 16, color: "#b00020" }}>{err}</div>;
  if (!fandom) return <div style={{ padding: 16 }}>Loading…</div>;

  return (
    <main style={{ maxWidth: 1040, margin: "0 auto", padding: 16 }}>
      <header
        style={{
          border: "1px solid #eee",
          borderRadius: 12,
          padding: 16,
          marginBottom: 16,
        }}
      >
        <h1 style={{ margin: 0 }}>{fandom.name}</h1>
        {fandom.category && (
          <span style={{
            display: "inline-block",
            padding: "4px 12px",
            background: "#f0f0f0",
            borderRadius: 16,
            fontSize: 12,
            marginTop: 8,
            color: "#666"
          }}>
            {fandom.category.name}
          </span>
        )}
        {fandom.description && <p style={{ color: "#666", marginTop: 12 }}>{fandom.description}</p>}
        <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
          <Link href="/fandoms" style={{ fontSize: 13, color: "#0a66c2" }}>
            ← All fandoms
          </Link>
          <Link href={`/fandoms/${slug}/add-location`} style={{ fontSize: 13, color: "#0a66c2" }}>
            ➕ Add location
          </Link>
        </div>
      </header>

      {/* Locations search */}
      <section style={{ marginBottom: 24 }}>
        <form onSubmit={search} style={{ display: "flex", gap: 8 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search locations in this fandom…"
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 8,
              border: "1px solid #ddd",
            }}
          />
          <button
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #111",
              background: "#111",
              color: "#fff",
            }}
          >
            Search
          </button>
        </form>

        {locations.length === 0 ? (
          <div style={{ padding: 24, textAlign: "center", color: "#666" }}>
            No locations found. <Link href={`/fandoms/${slug}/add-location`} style={{ color: "#0a66c2" }}>Add the first one</Link>
          </div>
        ) : (
          <ul
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 12,
              padding: 0,
              listStyle: "none",
              marginTop: 12,
            }}
          >
            {locations.map((loc) => (
              <li
                key={loc.id}
                style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}
              >
                <div style={{ fontWeight: 600 }}>{loc.name}</div>
                {loc.country && (
                  <div style={{ color: "#666", fontSize: 13 }}>{loc.country}</div>
                )}
                {loc.summary && (
                  <p style={{ color: "#888", fontSize: 13, marginTop: 8 }}>{loc.summary}</p>
                )}
                <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>
                  ({loc.lat.toFixed(3)}, {loc.lng.toFixed(3)})
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 13, color: "#0a66c2" }}
                  >
                    Directions →
                  </a>
                  <Link
                    href={`/sites/${loc.id}`}
                    style={{ fontSize: 13, color: "#0a66c2" }}
                  >
                    View details →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
