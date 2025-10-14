export const metadata = {
  title: "Fan Heritage",
  description: "Gamified travel app for fan-based heritage pilgrimages"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" }}>
        <header style={{ padding: "12px 16px", borderBottom: "1px solid #eee", display: "flex", gap: 12 }}>
          <a href="/" style={{ fontWeight: 700, textDecoration: "none", color: "#111" }}>Fan Heritage</a>
          <nav style={{ display: "flex", gap: 12 }}>
            <a href="/" style={{ color: "#555" }}>Sites</a>
            <a href="/add" style={{ color: "#555" }}>Add Site</a>
          </nav>
        </header>
        <main style={{ maxWidth: 960, margin: "0 auto", padding: 16 }}>{children}</main>
      </body>
    </html>
  );
}
