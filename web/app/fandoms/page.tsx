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
  const category = searchParams?.category ?? "";
  let [fandoms, categories]: [Fandom[], Category[]] = [[], []];

  try {
    categories = await fetchCategories();
    fandoms = await fetchFandoms(q, category);
  } catch {}

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Explore Fandoms</h1>
        <p className="text-gray-600">Discover UNESCO sites connected to your favorite fandoms</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-sm">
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
              className="group block bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:border-gray-300 transition-all"
            >
              <div className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {f.name}
              </div>
              {f.category?.name && (
                <div className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full mb-3">
                  {f.category.name}
                </div>
              )}
              {f.description && (
                <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                  {f.description}
                </p>
              )}
              <div className="text-xs font-medium text-blue-600">
                Explore →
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
