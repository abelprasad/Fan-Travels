// app/layout.tsx
import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: "#fff" }}>
        <header
          style={{
            borderBottom: "1px solid #eee",
            padding: "10px 16px",
            position: "sticky",
            top: 0,
            background: "#fff",
            zIndex: 10
          }}
        >
          <nav
            style={{
              maxWidth: 1040,
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Link href="/" style={{ fontWeight: 700, textDecoration: "none", color: "inherit" }}>
              FanTravels
            </Link>
            <div style={{ display: "flex", gap: 12 }}>
              <Link href="/fandoms">Fandoms</Link>
              <Link href="/map">Map</Link>
              <Link href="/add">Add</Link>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
