// app/page.tsx
import Link from "next/link";
import { fetchSites, type Site } from "../lib/api";
import { Sparkles, Map, Plus, Image, Theater, MapPin, Globe } from "lucide-react";
import { HeroSearch } from "./components/HeroSearch";
import { StatsOverview } from "./components/StatsOverview";
import { TrendingSites } from "./components/TrendingSites";
import { HeroCarousel } from "./components/HeroCarousel";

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
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 sm:p-12 lg:p-16 mb-12 shadow-2xl min-h-[500px] sm:min-h-[600px] lg:min-h-[70vh] flex items-center">
        {/* Rotating Background Images */}
        <HeroCarousel />

        {/* Overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />

        {/* Animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/40 via-purple-600/40 to-pink-600/40 animate-gradient" />

        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 -left-4 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse" />
          <div className="absolute bottom-0 -right-4 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse animation-delay-2000" />
        </div>

        <div className="relative z-10 w-full">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-6">
              <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white drop-shadow-2xl tracking-tight">
                FanTravels
              </h1>
              <Sparkles className="w-12 h-12 sm:w-16 sm:h-20 text-yellow-300 animate-pulse drop-shadow-2xl" />
            </div>
            <p className="text-xl sm:text-2xl text-white max-w-3xl mx-auto mb-8 leading-relaxed font-semibold drop-shadow-lg">
              Discover UNESCO World Heritage Sites connected to your favorite fandoms.
              Share check-ins, post photos, and connect with fellow fans around the globe.
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-10">
            <HeroSearch />
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/fandoms"
              className="px-10 py-5 rounded-2xl bg-white text-gray-900 font-bold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-2xl hover:shadow-3xl flex items-center gap-3 text-lg"
            >
              <Theater className="w-6 h-6" />
              Explore Fandoms
            </Link>
            <Link
              href="/map"
              className="px-10 py-5 rounded-2xl bg-white/20 backdrop-blur-md text-white font-bold hover:bg-white/30 transition-all border-2 border-white/40 flex items-center gap-3 shadow-2xl text-lg transform hover:scale-105"
            >
              <Map className="w-6 h-6" />
              Open Map
            </Link>
            <Link
              href="/add"
              className="px-10 py-5 rounded-2xl bg-white/20 backdrop-blur-md text-white font-bold hover:bg-white/30 transition-all border-2 border-white/40 flex items-center gap-3 shadow-2xl text-lg transform hover:scale-105"
            >
              <Plus className="w-6 h-6" />
              Add a Site
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Get Started</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <NavCard
            title="Fandoms"
            body="Browse all sites and join discussions."
            href="/fandoms"
            icon={<Theater className="w-10 h-10" />}
          />
          <NavCard
            title="Map"
            body="Explore all locations on an interactive map."
            href="/map"
            icon={<Map className="w-10 h-10" />}
          />
          <NavCard
            title="Add a Site"
            body="Suggest a new UNESCO site to the catalog."
            href="/add"
            icon={<Plus className="w-10 h-10" />}
          />
          <NavCard
            title="Recent Posts"
            body="See what the community is sharing."
            href="/posts"
            icon={<Image className="w-10 h-10" />}
          />
        </div>
      </section>

      {/* Statistics Overview */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Community Stats</h2>
        <StatsOverview />
      </section>

      {/* Trending Sites */}
      <section className="mb-12">
        <TrendingSites />
      </section>

      {/* Featured Sites */}
      <section>
        <div className="flex justify-between items-baseline mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Explore Heritage Sites</h2>
            <p className="text-gray-600 dark:text-gray-400">Discover UNESCO wonders around the world</p>
          </div>
          <Link href="/fandoms" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 group">
            View all
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400 mb-4 text-lg">No sites yet.</p>
            <Link href="/add" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold inline-flex items-center gap-2">
              Add your first site
              <span>→</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featured.map((s, index) => {
              return (
                <Link
                  key={s.id}
                  href={`/sites/${s.id}`}
                  className="group flex overflow-hidden rounded-3xl bg-white dark:bg-gray-800 shadow-xl hover:shadow-2xl transition-all duration-500 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500"
                >
                  {/* Image Section */}
                  <div className="relative w-2/5 flex-shrink-0 overflow-hidden">
                    {s.image_url ? (
                      <img
                        src={s.image_url}
                        alt={s.name}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className={`absolute inset-0 w-full h-full bg-gradient-to-br ${[
                        'from-violet-500 via-purple-500 to-fuchsia-600',
                        'from-cyan-500 via-blue-500 to-indigo-600',
                        'from-rose-500 via-pink-500 to-purple-600',
                        'from-amber-500 via-orange-500 to-red-600',
                        'from-emerald-500 via-teal-500 to-cyan-600',
                        'from-indigo-500 via-violet-500 to-purple-600'
                      ][index % 6]} relative overflow-hidden`}>
                        {/* Animated overlay pattern */}
                        <div className="absolute inset-0 opacity-30">
                          <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent animate-pulse" />
                          <div className="absolute top-0 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-slow-drift" />
                          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-black/10 rounded-full blur-3xl animate-slow-drift-reverse" />
                        </div>
                      </div>
                    )}

                    {/* Icon Badge on Image */}
                    <div className="absolute top-4 left-4 z-10">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="flex-1 p-6 flex flex-col justify-between">
                    {/* Header */}
                    <div>
                      {/* Country Badge */}
                      <div className="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-3">
                        <Globe className="w-3 h-3 text-blue-600 dark:text-blue-400 mr-1.5" />
                        <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                          {s.country}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-black text-gray-900 dark:text-white text-xl mb-3 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        {s.name}
                      </h3>

                      {/* Summary */}
                      {s.summary && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 leading-relaxed">
                          {s.summary}
                        </p>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm group-hover:gap-3 transition-all">
                        <span>Explore Site</span>
                        <span className="transform group-hover:translate-x-1 transition-transform">→</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-400 dark:text-gray-500 text-xs">
                        <MapPin className="w-3 h-3" />
                        <span>UNESCO Site</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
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
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group block bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl hover:border-blue-300 dark:hover:border-blue-500 transition-all transform hover:-translate-y-1 hover:bg-gradient-to-br hover:from-blue-50 hover:to-purple-50 dark:hover:from-gray-700 dark:hover:to-gray-700"
    >
      <div className="text-blue-600 dark:text-blue-400 mb-4 group-hover:scale-110 transition-transform">{icon}</div>
      <div className="font-bold text-gray-900 dark:text-white text-lg mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {title}
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">{body}</div>
      <div className="text-sm font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
        Open
        <span className="group-hover:translate-x-1 transition-transform">→</span>
      </div>
    </Link>
  );
}
