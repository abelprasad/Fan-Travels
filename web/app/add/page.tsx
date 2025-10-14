"use client";

import { useState } from "react";
import { createSite } from "../../lib/api";
import { useRouter } from "next/navigation";

export default function AddSitePage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", country: "", lat: "", lng: "", summary: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await createSite({
        name: form.name.trim(),
        country: form.country.trim(),
        lat: Number(form.lat),
        lng: Number(form.lng),
        summary: form.summary || undefined
      });
      router.push("/");
      router.refresh();
    } catch (e: any) {
      setErr(e.message || "Failed to create");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 24, margin: "12px 0" }}>Add a Site</h1>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, maxWidth: 520 }}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          style={inputStyle}
        />
        <input
          placeholder="Country"
          value={form.country}
          onChange={(e) => setForm({ ...form, country: e.target.value })}
          required
          style={inputStyle}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="Lat (e.g., 51.771)"
            value={form.lat}
            onChange={(e) => setForm({ ...form, lat: e.target.value })}
            required
            style={{ ...inputStyle, flex: 1 }}
          />
          <input
            placeholder="Lng (e.g., -10.541)"
            value={form.lng}
            onChange={(e) => setForm({ ...form, lng: e.target.value })}
            required
            style={{ ...inputStyle, flex: 1 }}
          />
        </div>
        <textarea
          placeholder="Summary (optional)"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          rows={4}
          style={{ ...inputStyle, resize: "vertical" }}
        />
        {err && <div style={{ color: "crimson", fontSize: 14 }}>{err}</div>}
        <button disabled={loading} style={buttonStyle}>
          {loading ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #ddd",
  borderRadius: 8,
  fontSize: 14
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 8,
  fontWeight: 600,
  background: "#111",
  color: "white",
  border: "none",
  cursor: "pointer"
};
