// app/login/page.tsx
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../lib/auth-context";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Login failed");
      }

      const data = await res.json();
      // Store token and update auth context
      localStorage.setItem("access_token", data.access_token);
      await login(data.access_token);

      // Redirect to home page
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 440, margin: "0 auto", padding: 16 }}>
      <div
        style={{
          border: "1px solid #eee",
          borderRadius: 12,
          padding: 24,
          marginTop: 40,
        }}
      >
        <h1 style={{ margin: 0, marginBottom: 24 }}>Login</h1>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label htmlFor="username" style={{ display: "block", marginBottom: 6, fontSize: 14, fontWeight: 500 }}>
              Username
            </label>
            <input
              id="username"
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
              style={{
                width: "100%",
                padding: 10,
                borderRadius: 8,
                border: "1px solid #ddd",
                fontSize: 14,
              }}
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: "block", marginBottom: 6, fontSize: 14, fontWeight: 500 }}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              style={{
                width: "100%",
                padding: 10,
                borderRadius: 8,
                border: "1px solid #ddd",
                fontSize: 14,
              }}
            />
          </div>

          {error && (
            <div style={{ padding: 12, background: "#fee", color: "#b00020", borderRadius: 8, fontSize: 14 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: 12,
              borderRadius: 8,
              border: "none",
              background: loading ? "#999" : "#111",
              color: "#fff",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 14,
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div style={{ marginTop: 16, textAlign: "center", fontSize: 14 }}>
          Don't have an account?{" "}
          <Link href="/register" style={{ color: "#0a66c2" }}>
            Register here
          </Link>
        </div>

        <div style={{ marginTop: 12, textAlign: "center" }}>
          <Link href="/" style={{ fontSize: 13, color: "#666" }}>
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
