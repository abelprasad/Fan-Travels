// app/admin/fandoms/page.tsx
"use client";

import { useEffect, useState } from "react";
import { adminCreateFandom, adminUpdateFandom, uploadFandomImage, fetchFandoms, type Fandom, API_BASE } from "../../../lib/api";

export default function AdminFandomsPage() {
  const [token, setToken] = useState<string>("");
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [cover, setCover] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [fandoms, setFandoms] = useState<Fandom[]>([]);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      setErr(null);
      setFandoms(await fetchFandoms());
    } catch (e: any) {
      setErr(e.message || "Failed");
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setSlug("");
    setName("");
    setDescription("");
    setCover("");
    setImageFile(null);
    setEditingId(null);
  };

  const startEdit = (f: Fandom) => {
    setEditingId(f.id);
    setSlug(f.slug);
    setName(f.name);
    setDescription(f.description || "");
    setCover(f.cover_image_url || "");
    setImageFile(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setErr("Please enter admin token");
      return;
    }

    try {
      setErr(null);
      setUploading(true);
      console.log("Submitting fandom...", { editingId, slug, name });

      if (editingId) {
        // Update existing fandom
        console.log("Updating fandom:", editingId);
        await adminUpdateFandom(
          editingId,
          {
            slug,
            name,
            description: description || undefined,
            cover_image_url: cover || undefined,
          },
          token
        );
        console.log("Fandom updated successfully");

        // If image file is selected, upload it
        if (imageFile) {
          console.log("Uploading image...");
          await uploadFandomImage(editingId, imageFile, token);
          console.log("Image uploaded successfully");
        }
      } else {
        // Create new fandom
        const created = await adminCreateFandom(
          {
            slug,
            name,
            description: description || undefined,
            cover_image_url: cover || undefined,
          },
          token
        );

        // If image file is selected, upload it
        if (imageFile && created.id) {
          await uploadFandomImage(created.id, imageFile, token);
        }
      }

      resetForm();
      await load();
    } catch (e: any) {
      setErr(e.message || "Failed");
    } finally {
      setUploading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 16 }}>
      <h1>Admin · Fandoms</h1>
      <p style={{ color: "#666" }}>
        Enter your admin token (matches <code>ADMIN_TOKEN</code> on the API).
      </p>
      <input
        placeholder="X-Admin-Token (dev-admin-token)"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        style={{ padding: 8, borderRadius: 8, border: "1px solid #ddd", width: "100%", margin: "8px 0 16px" }}
      />

      <h2>{editingId ? "Edit Fandom" : "Create New Fandom"}</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 10, marginBottom: 20, padding: 16, border: "2px solid #eee", borderRadius: 12 }}>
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
        <textarea
          placeholder="description (optional)"
          value={description} onChange={(e) => setDescription(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd", minHeight: 120 }}
        />
        <input
          placeholder="cover_image_url (optional - leave blank to upload file)"
          value={cover} onChange={(e) => setCover(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
        />
        <div>
          <label style={{ display: "block", marginBottom: 4, fontSize: 14, fontWeight: 500 }}>
            Or upload an image file:
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ padding: 8, borderRadius: 8, border: "1px solid #ddd", width: "100%" }}
          />
          {imageFile && <p style={{ fontSize: 12, color: "#666", marginTop: 4 }}>Selected: {imageFile.name}</p>}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            disabled={uploading}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #111",
              background: uploading ? "#999" : "#111",
              color: "#fff",
              flex: 1,
              cursor: uploading ? "not-allowed" : "pointer"
            }}
          >
            {uploading ? "Saving..." : editingId ? "Update Fandom" : "Create Fandom"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #999", background: "#fff", color: "#666" }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 style={{ marginTop: 24 }}>Existing Fandoms</h2>
      <ul style={{ padding: 0, listStyle: "none", display: "grid", gap: 12 }}>
        {fandoms.map((f) => (
          <li key={f.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12, display: "flex", gap: 12, alignItems: "center" }}>
            {f.cover_image_url && (
              <img
                src={f.cover_image_url.startsWith('/static') ? `${API_BASE}${f.cover_image_url}` : f.cover_image_url}
                alt={f.name}
                style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 8 }}
              />
            )}
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{f.name}</div>
              <div style={{ fontSize: 12, color: "#666" }}>slug: {f.slug}</div>
              {f.description && <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>{f.description}</div>}
            </div>
            <button
              onClick={() => startEdit(f)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "1px solid #3b82f6",
                background: "#3b82f6",
                color: "#fff",
                cursor: "pointer"
              }}
            >
              Edit
            </button>
          </li>
        ))}
      </ul>
      {err && <p style={{ color: "#b00020", marginTop: 10, padding: 12, background: "#fee", borderRadius: 8 }}>{err}</p>}
    </main>
  );
}
