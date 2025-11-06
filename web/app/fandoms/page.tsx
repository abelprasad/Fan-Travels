// app/fandoms/page.tsx
import Link from "next/link";
import { fetchFandoms, fetchCategories } from "../../lib/api";
import type { Fandom, Category } from "../../lib/types";

export default async function FandomsIndex({
  searchParams,
}: {
  searchParams?: { q?: string; category?: string };
}) {
  const q = searchParams?.q ?? "";
  const category = searchParams?.category ?? ""; // slug or id
  let [fandoms, categories]: [Fandom[], Category[]] = [[], []];

  try {
    categories = await fetchCategories();
    fandoms = await fetchFandoms(q, category);
  } catch {}

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: 16 }}>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>Fandoms</h1>

      {/* Filters */}
      <form style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, marginBottom: 12 }}>
        <input
          name="q"
          defaultValue={q}
          placeholder="Search fandoms…"
          style={{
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

        <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8, flexWrap: "wrap" }}>
          <CategoryPill href={`/fandoms?${buildQS(q, "")}`} label="All" active={!category} />
          {categories.map((c) => (
            <CategoryPill
              key={c.id}
              href={`/fandoms?${buildQS(q, c.slug)}`}
              label={c.name}
              active={category === c.slug || category === String(c.id)}
            />
          ))}
        </div>
      </form>

      {/* Results */}
      {fandoms.length === 0 ? (
        <p style={{ color: "#666" }}>No matches.</p>
      ) : (
        <ul
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
            padding: 0,
            listStyle: "none",
          }}
        >
          {fandoms.map((f) => (
            <li
              key={f.id}
              style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}
            >
              <Link
                href={`/fandoms/${f.slug ?? f.id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div style={{ fontWeight: 600 }}>{f.name}</div>
                {f.category?.name && (
                  <div style={{ color: "#0a66c2", fontSize: 12, marginTop: 2 }}>
                    {f.category.name}
                  </div>
                )}
                {f.description && (
                  <div style={{ color: "#666", fontSize: 13, marginTop: 4 }}>
                    {f.description}
                  </div>
                )}
                <div style={{ marginTop: 8, fontSize: 12, color: "#0a66c2" }}>
                  Open →
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function buildQS(q: string, category: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  return params.toString();
}

function CategoryPill({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      style={{
        fontSize: 13,
        border: "1px solid",
        borderColor: active ? "#111" : "#ddd",
        background: active ? "#111" : "#fff",
        color: active ? "#fff" : "#111",
        padding: "6px 10px",
        borderRadius: 999,
        textDecoration: "none",
      }}
    >
      {label}
    </Link>
  );
}
