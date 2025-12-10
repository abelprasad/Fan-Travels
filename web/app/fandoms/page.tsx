// app/fandoms/page.tsx
import Link from "next/link";
import { fetchFandoms, fetchCategories, API_BASE } from "../../lib/api";
import type { Fandom, Category } from "../../lib/types";

// Helper to resolve image URLs
function getImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('/static')) {
    return `${API_BASE}${url}`;
  }
  return url;
}

export default async function FandomsIndex({
  searchParams,
}: {
  searchParams?: { q?: string; category?: string };
}) {
  const q = searchParams?.q ?? "";
  const category = searchParams?.category ?? "";
  let [fandoms, categories]: [Fandom[], Category[]] = [[], []];

  try {
    categories = await fetchCategories();
    fandoms = await fetchFandoms(q, category);
  } catch {}

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Explore Fandoms</h1>
        <p className="text-gray-600 dark:text-gray-400">Discover UNESCO sites connected to your favorite fandoms</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-8 shadow-sm">
        <form className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search fandoms…"
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
          <button className="px-6 py-3 rounded-xl bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors shadow-md hover:shadow-lg">
            Search
          </button>

          <div className="md:col-span-2 flex gap-2 flex-wrap">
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
      </div>

      {/* Results */}
      {fandoms.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <p className="text-gray-500 text-lg">No fandoms found matching your search.</p>
          <Link href="/fandoms" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {fandoms.map((f) => (
            <Link
              key={f.id}
              href={`/fandoms/${f.slug ?? f.id}`}
              className="group block relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
            >
              {/* Background Image */}
              <div className="absolute inset-0">
                {f.cover_image_url ? (
                  <img
                    src={getImageUrl(f.cover_image_url) || ''}
                    alt={f.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600" />
                )}
              </div>

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

              {/* Content */}
              <div className="relative p-6 h-64 flex flex-col justify-end">
                {f.category?.name && (
                  <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-medium rounded-full mb-3 w-fit">
                    {f.category.name}
                  </div>
                )}
                <div className="font-bold text-white text-xl mb-2 group-hover:text-blue-300 transition-colors">
                  {f.name}
                </div>
                {f.description && (
                  <p className="text-sm text-gray-200 line-clamp-2 mb-3">
                    {f.description}
                  </p>
                )}
                <div className="text-xs font-medium text-blue-300 flex items-center gap-1">
                  Explore
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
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
      className={`text-sm px-4 py-2 rounded-full border transition-all font-medium ${
        active
          ? "bg-gray-900 text-white border-gray-900"
          : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
      }`}
    >
      {label}
    </Link>
  );
}
