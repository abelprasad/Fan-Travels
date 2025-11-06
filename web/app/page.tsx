// app/page.tsx
import Link from "next/link";
import { fetchSites, type Site } from "../lib/api";

export default async function HomePage() {
  let sites: Site[] = [];
  try {
    // tiny “featured” strip (optional)
    sites = await fetchSites();
  } catch {
    // ignore fetch errors on the hero; we just won't show featured
  }

  const featured = sites.slice(0, 4);

  return (
    <main style={{ maxWidth: 1040, margin: "0 auto", padding: 16 }}>
      {/* Hero */}
      <section
        style={{
          border: "1px solid #eee",
          borderRadius: 16,
          padding: 24,
          marginBottom: 24,
          background: "radial-gradient(1200px 400px at 20% -10%, #f7fafc, #fff)"
        }}
      >
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>FanTravels</h1>
        <p style={{ marginTop: 8, color: "#555", maxWidth: 680 }}>
          Discover UNESCO sites, share check-ins and photos, and discuss your
          favorite places with fellow fans.
        </p>

        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          <Link
            href="/fandoms"
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #111",
              background: "#111",
              color: "#fff",
              textDecoration: "none",
              fontSize: 14
            }}
          >
            Explore Fandoms
          </Link>
          <Link
            href="/map"
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #ddd",
              textDecoration: "none",
              fontSize: 14,
              color: "#111"
            }}
          >
            Open Map
          </Link>
          <Link
            href="/add"
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #ddd",
              textDecoration: "none",
              fontSize: 14,
              color: "#111"
            }}
          >
            Add a Site
          </Link>
        </div>
      </section>

      {/* Navigation cards */}
      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, margin: "0 0 12px 0" }}>Get started</h2>
        <ul
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 12,
            padding: 0,
            listStyle: "none"
          }}
        >
          <NavCard
            title="Fandoms"
            body="Browse all sites and join discussions."
            href="/fandoms"
          />
          <NavCard
            title="Map"
            body="See nearby sites; GPS check-ins coming soon."
            href="/map"
          />
          <NavCard
            title="Add a Site"
            body="Suggest a new UNESCO site to the catalog."
            href="/add"
          />
          <NavCard
            title="Recent Posts"
            body="See what the community is sharing."
            href="/posts"
          />
        </ul>
      </section>

      {/* Featured strip */}
      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h2 style={{ fontSize: 18, margin: "0 0 12px 0" }}>Featured fandoms</h2>
          <Link href="/fandoms" style={{ fontSize: 13, color: "#0a66c2" }}>
            View all →
          </Link>
        </div>

        {featured.length === 0 ? (
          <div style={{ color: "#666", fontSize: 14 }}>
            No sites yet. Visit <Link href="/add">Add a Site</Link> to create one.
          </div>
        ) : (
          <ul
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              padding: 0,
              listStyle: "none"
            }}
          >
            {featured.map((s) => (
              <li
                key={s.id}
                style={{
                  border: "1px solid #eee",
                  borderRadius: 12,
                  padding: 12
                }}
              >
                <Link
                  href={`/sites/${s.id}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div style={{ fontWeight: 600, lineHeight: 1.3 }}>{s.name}</div>
                  <div style={{ color: "#666", fontSize: 13 }}>{s.country}</div>
                  <div style={{ color: "#888", fontSize: 12, marginTop: 6 }}>
                    ({s.lat.toFixed(3)}, {s.lng.toFixed(3)})
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function NavCard({
  title,
  body,
  href
}: {
  title: string;
  body: string;
  href: string;
}) {
  return (
    <li
      style={{
        border: "1px solid #eee",
        borderRadius: 12,
        padding: 16
      }}
    >
      <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>{title}</div>
        <div style={{ color: "#555", fontSize: 14 }}>{body}</div>
        <div style={{ marginTop: 10, fontSize: 12, color: "#0a66c2" }}>
          Open →
        </div>
      </Link>
    </li>
  );
}
