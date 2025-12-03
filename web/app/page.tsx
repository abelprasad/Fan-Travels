// app/page.tsx
import Link from "next/link";
import { fetchSites, type Site } from "../lib/api";

export default async function HomePage() {
  let sites: Site[] = [];
  try {
    sites = await fetchSites();
  } catch {
    // ignore fetch errors on the hero
  }

  const featured = sites.slice(0, 4);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-white to-purple-50 border border-gray-200 p-8 sm:p-12 mb-12 shadow-sm">
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            FanTravels
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mb-8">
            Discover UNESCO World Heritage Sites connected to your favorite fandoms.
            Share check-ins, post photos, and connect with fellow fans around the globe.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/fandoms"
              className="px-6 py-3 rounded-xl bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors shadow-md hover:shadow-lg"
            >
              Explore Fandoms
            </Link>
            <Link
              href="/map"
              className="px-6 py-3 rounded-xl bg-white border border-gray-300 text-gray-900 font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              Open Map
            </Link>
            <Link
              href="/add"
              className="px-6 py-3 rounded-xl bg-white border border-gray-300 text-gray-900 font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              Add a Site
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Get Started</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <NavCard
            title="Fandoms"
            body="Browse all sites and join discussions."
            href="/fandoms"
            icon="🎭"
          />
          <NavCard
            title="Map"
            body="See nearby sites; GPS check-ins coming soon."
            href="/map"
            icon="🗺️"
          />
          <NavCard
            title="Add a Site"
            body="Suggest a new UNESCO site to the catalog."
            href="/add"
            icon="➕"
          />
          <NavCard
            title="Recent Posts"
            body="See what the community is sharing."
            href="/posts"
            icon="📸"
          />
        </div>
      </section>

      {/* Featured Sites */}
      <section>
        <div className="flex justify-between items-baseline mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Sites</h2>
          <Link href="/fandoms" className="text-sm font-medium text-blue-600 hover:text-blue-700">
            View all →
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-500 mb-4">No sites yet.</p>
            <Link href="/add" className="text-blue-600 hover:text-blue-700 font-medium">
              Add your first site →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map((s) => (
              <Link
                key={s.id}
                href={`/sites/${s.id}`}
                className="group block bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-lg hover:border-gray-300 transition-all"
              >
                <div className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {s.name}
                </div>
                <div className="text-sm text-gray-600 mb-3">{s.country}</div>
                <div className="text-xs text-gray-400 font-mono">
                  {s.lat.toFixed(3)}, {s.lng.toFixed(3)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function NavCard({
  title,
  body,
  href,
  icon
}: {
  title: string;
  body: string;
  href: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="group block bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg hover:border-gray-300 transition-all"
    >
      <div className="text-3xl mb-3">{icon}</div>
      <div className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
        {title}
      </div>
      <div className="text-sm text-gray-600 mb-4">{body}</div>
      <div className="text-xs font-medium text-blue-600">
        Open →
      </div>
    </Link>
  );
}
