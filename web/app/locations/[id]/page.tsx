// app/locations/[id]/page.tsx
import Link from "next/link";
import {
  fetchLocation,
  fetchCommentsFor,
  fetchReviews,
} from "../../../lib/api";
import type { Location, Review } from "../../../lib/types";

export default async function LocationPage({
  params,
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  const loc: Location = await fetchLocation(id);
  const [reviews, comments] = await Promise.all([
    fetchReviews({ location_id: id }),
    fetchCommentsFor({ location_id: id }),
  ]);

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: 16 }}>
      <Link
        href={`/fandoms/${loc.fandom_id}`}
        style={{ fontSize: 13, color: "#0a66c2" }}
      >
        ← Back to fandom
      </Link>
      <h1 style={{ margin: "8px 0" }}>{loc.name}</h1>
      {loc.country && <div style={{ color: "#666" }}>{loc.country}</div>}
      <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>
        ({loc.lat.toFixed(3)}, {loc.lng.toFixed(3)})
      </div>
      <p style={{ marginTop: 12 }}>{loc.summary}</p>
      <p style={{ marginTop: 10 }}>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`}
          target="_blank"
          rel="noreferrer"
          style={{ color: "#0a66c2" }}
        >
          Directions →
        </a>
      </p>

      <section style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 18, margin: "0 0 8px 0" }}>Reviews</h2>
        <ul style={{ padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
          {reviews.length === 0 && <li style={{ color: "#666" }}>No reviews yet.</li>}
          {reviews.map((r: Review) => (
            <li
              key={r.id}
              style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span>
                  {[1, 2, 3, 4, 5]
                    .map((n) => (n <= (r.rating || 0) ? "★" : "☆"))
                    .join(" ")}
                </span>
                <div style={{ color: "#888", fontSize: 12 }}>
                  {new Date(r.created_at).toLocaleString()}
                </div>
              </div>
              {r.body && <p style={{ marginTop: 6 }}>{r.body}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 18, margin: "0 0 8px 0" }}>Comments</h2>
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
