// app/fandoms/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchFandom,
  fetchLocationsByFandom,
  fetchCommentsFor,
  createCommentFor,
  fetchReviews,
  createReview,
} from "../../../lib/api";
import type { Fandom, Location, Review } from "../../../lib/types";

export default function FandomPage({ params }: { params: { id: string } }) {
  const fandomId = Number(params.id);
  const [fandom, setFandom] = useState<Fandom | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [q, setQ] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [cBody, setCBody] = useState("");
  const [rBody, setRBody] = useState("");
  const [rating, setRating] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    try {
      setErr(null);
      const [f, locs, cms, rvs] = await Promise.all([
        fetchFandom(fandomId),
        fetchLocationsByFandom(fandomId, q),
        fetchCommentsFor({ fandom_id: fandomId }),
        fetchReviews({ fandom_id: fandomId }),
      ]);
      setFandom(f);
      setLocations(locs);
      setComments(cms);
      setReviews(rvs);
    } catch (e: any) {
      setErr(e.message || "Failed");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fandomId]);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    await load();
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cBody.trim()) return;
    const snapshot = cBody;
    setCBody("");
    try {
      await createCommentFor({ fandom_id: fandomId, body: snapshot });
      await load();
    } catch (e: any) {
      setCBody(snapshot);
      setErr(e.message || "Failed");
    }
  };

  const addReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return;
    const payload = { rating, body: rBody || undefined, fandom_id: fandomId };
    setRBody("");
    setRating(0);
    try {
      await createReview(payload);
      await load();
    } catch (e: any) {
      setErr(e.message || "Failed");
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
        {fandom.description && <p style={{ color: "#666" }}>{fandom.description}</p>}
        <Link href="/fandoms" style={{ fontSize: 13, color: "#0a66c2" }}>
          ← All fandoms
        </Link>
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
                  href={`/locations/${loc.id}`}
                  style={{ fontSize: 13, color: "#0a66c2" }}
                >
                  Open details →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Reviews */}
      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, margin: "0 0 8px 0" }}>Reviews</h2>
        <form
          onSubmit={addReview}
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <StarPicker value={rating} onChange={setRating} />
          <input
            value={rBody}
            onChange={(e) => setRBody(e.target.value)}
            placeholder="Share a quick thought (optional)…"
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 8,
              border: "1px solid #ddd",
            }}
          />
          <button
            disabled={!rating}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #111",
              background: "#111",
              color: "#fff",
            }}
          >
            Post
          </button>
        </form>

        <ul style={{ padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
          {reviews.length === 0 && <li style={{ color: "#666" }}>No reviews yet.</li>}
          {reviews.map((r) => (
            <li
              key={r.id}
              style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Stars value={r.rating} />
                <div style={{ color: "#888", fontSize: 12 }}>
                  {new Date(r.created_at).toLocaleString()}
                </div>
              </div>
              {r.body && <p style={{ marginTop: 6 }}>{r.body}</p>}
            </li>
          ))}
        </ul>
      </section>

      {/* Comments */}
      <section>
        <h2 style={{ fontSize: 18, margin: "0 0 8px 0" }}>Comments</h2>
        <form
          onSubmit={addComment}
          style={{ display: "flex", gap: 8, marginBottom: 12 }}
        >
          <input
            value={cBody}
            onChange={(e) => setCBody(e.target.value)}
            placeholder="Write a comment…"
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 8,
              border: "1px solid #ddd",
            }}
          />
          <button
            disabled={!cBody.trim()}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #111",
              background: "#111",
              color: "#fff",
            }}
          >
            Reply
          </button>
        </form>
        <ul style={{ padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
          {comments.length === 0 && (
            <li style={{ color: "#666" }}>Be the first to comment.</li>
          )}
          {comments.map((c: any) => (
            <li
              key={c.id}
              style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}
            >
              <div style={{ color: "#888", fontSize: 12 }}>
                {new Date(c.created_at).toLocaleString()}
              </div>
              <p style={{ marginTop: 6 }}>{c.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          style={{
            background: "transparent",
            border: 0,
            cursor: "pointer",
            fontSize: 18,
          }}
        >
          {n <= value ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}

function Stars({ value }: { value: number }) {
  return <span>{[1, 2, 3, 4, 5].map((n) => (n <= value ? "★" : "☆")).join(" ")}</span>;
}
