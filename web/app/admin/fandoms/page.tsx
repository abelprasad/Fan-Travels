// app/admin/fandoms/page.tsx
"use client";

import { useEffect, useState } from "react";
import { adminCreateFandom, fetchFandoms, type Fandom } from "@/lib/api";

export default function AdminFandomsPage() {
  const [token, setToken] = useState<string>("");
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [cover, setCover] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [fandoms, setFandoms] = useState<Fandom[]>([]);

  const load = async () => {
    try {
      setErr(null);
      setFandoms(await fetchFandoms());
    } catch (e: any) {
      setErr(e.message || "Failed");
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setErr(null);
      await adminCreateFandom(
        {
          slug,
          name,
          description: description || undefined,
          cover_image_url: cover || undefined,
        },
        token
      );
      setSlug(""); setName(""); setDescription(""); setCover("");
      await load();
    } catch (e: any) {
      setErr(e.message || "Failed");
    }
  };

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 16 }}>
      <h1>Admin · Fandoms</h1>
      <p style={{ color: "#666" }}>
        Enter your admin token (matches <code>ADMIN_TOKEN</code> on the API).
      </p>
      <input
        placeholder="X-Admin-Token"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        style={{ padding: 8, borderRadius: 8, border: "1px solid #ddd", width: "100%", margin: "8px 0 16px" }}
      />

      <form onSubmit={submit} style={{ display: "grid", gap: 10, marginBottom: 20 }}>
        <input
          required placeholder="slug (e.g., anime)"
          value={slug} onChange={(e) => setSlug(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
        />
        <input
          required placeholder="name (e.g., Anime)"
          value={name} onChange={(e) => setName(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
        />
        <input
          placeholder="cover_image_url"
          value={cover} onChange={(e) => setCover(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
        />
        <textarea
          placeholder="description (optional)"
          value={description} onChange={(e) => setDescription(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd", minHeight: 120 }}
        />
        <button
          type="submit"
          style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #111", background: "#111", color: "#fff" }}
        >
          Create Fandom
        </button>
      </form>

      <h2 style={{ marginTop: 24 }}>Existing Fandoms</h2>
      <ul style={{ padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
        {fandoms.map((f) => (
          <li key={f.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
            <div style={{ fontWeight: 600 }}>{f.name}</div>
            <div style={{ fontSize: 12, color: "#666" }}>slug: {f.slug}</div>
          </li>
        ))}
      </ul>
      {err && <p style={{ color: "#b00020", marginTop: 10 }}>{err}</p>}
    </main>
  );
}
