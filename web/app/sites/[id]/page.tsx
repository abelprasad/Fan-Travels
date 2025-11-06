import { fetchSite, fetchPostsBySite } from "../../../lib/api";
import Link from "next/link";

export default async function SitePage({ params }: { params: { id: string } }) {
  const siteId = Number(params.id);
  const [site, posts] = await Promise.all([fetchSite(siteId), fetchPostsBySite(siteId)]);

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: 16 }}>
      <header style={{ border: "1px solid #eee", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>{site.name}</h1>
        <div style={{ color: "#666" }}>{site.country}</div>
      </header>

      <form action="#" style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {/* Replace this with your real post-create action or client component */}
        <input name="caption" placeholder="Share something…" style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #ddd" }} />
        <button type="submit" style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #000", background: "#000", color: "#fff" }}>
          Post
        </button>
      </form>

      {posts.length === 0 ? (
        <p style={{ color: "#666" }}>No posts yet.</p>
      ) : (
        <ul style={{ display: "grid", gap: 12, padding: 0, listStyle: "none" }}>
          {posts.map(p => (
            <li key={p.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
              <Link href={`/posts/${p.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <div style={{ fontSize: 12, color: "#888" }}>{new Date(p.created_at).toLocaleString()}</div>
                <p style={{ marginTop: 6 }}>{p.caption ?? "Untitled post"}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
