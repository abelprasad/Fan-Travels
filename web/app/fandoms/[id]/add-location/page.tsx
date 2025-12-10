// app/fandoms/[slug]/add-location/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  fetchFandomBySlug,
  createLocationForFandom,
  type Fandom,
} from "../../../../lib/api";

export default function AddLocationPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const slug = params.id;

  const [fandom, setFandom] = useState<Fandom | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [lat, setLat] = useState<string>("");
  const [lng, setLng] = useState<string>("");
  const [summary, setSummary] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr(null);
        const f = await fetchFandomBySlug(slug);
        setFandom(f);
      } catch (e: any) {
        setErr(e.message || "Failed to load fandom");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fandom) return;
    const latNum = Number(lat);
    const lngNum = Number(lng);
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      setErr("Latitude and longitude must be numbers");
      return;
    }
    try {
      setErr(null);
      await createLocationForFandom(fandom.id, {
        name,
        country,
        lat: latNum,
        lng: lngNum,
        summary: summary || undefined,
      });
      router.push(`/fandoms/${slug}`); // back to fandom page
    } catch (e: any) {
      setErr(e.message || "Failed to create location");
    }
  };

  if (loading) return <div style={{ padding: 16 }}>Loading…</div>;
  if (err) return <div style={{ padding: 16, color: "#b00020" }}>{err}</div>;
  if (!fandom) return <div style={{ padding: 16 }}>Not found</div>;

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 16 }}>
      <h1 style={{ margin: "0 0 12px 0" }}>Add a Location to {fandom.name}</h1>
      <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
        <input
          required
          placeholder="Location name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
        />
        <input
          required
          placeholder="Country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input
            required
            placeholder="Latitude"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
          />
          <input
            required
            placeholder="Longitude"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
          />
        </div>
        <textarea
          placeholder="Short summary (optional)"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          style={{
            padding: 10,
            borderRadius: 10,
            border: "1px solid #ddd",
            minHeight: 120,
          }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #111",
              background: "#111",
              color: "#fff",
            }}
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => history.back()}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #ddd",
              background: "#fff",
              color: "#111",
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  );
}
