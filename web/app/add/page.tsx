"use client";

import { useState, useEffect } from "react";
import { createSite, fetchFandoms, createLocationForFandom, fetchCategories, adminCreateFandom, adminCreateCategory, type Fandom, type Category } from "../../lib/api";
import { useRouter } from "next/navigation";

export default function AddSitePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    country: "",
    lat: "",
    lng: "",
    summary: "",
    categoryId: "",
    fandomId: "",
    newFandomName: "",
    newCategoryName: ""
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [allFandoms, setAllFandoms] = useState<Fandom[]>([]);
  const [filteredFandoms, setFilteredFandoms] = useState<Fandom[]>([]);
  const [showNewFandomInput, setShowNewFandomInput] = useState(false);
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
    fetchFandoms().then(setAllFandoms).catch(() => {});
  }, []);

  // Filter fandoms when category changes
  useEffect(() => {
    if (form.categoryId && !showNewCategoryInput) {
      const filtered = allFandoms.filter(f => f.category_id === Number(form.categoryId));
      setFilteredFandoms(filtered);
    } else {
      setFilteredFandoms([]);
    }
    // Reset fandom selection when category changes
    setForm(prev => ({ ...prev, fandomId: "", newFandomName: "" }));
    setShowNewFandomInput(false);
  }, [form.categoryId, allFandoms, showNewCategoryInput]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const siteData = {
        name: form.name.trim(),
        country: form.country.trim(),
        lat: Number(form.lat),
        lng: Number(form.lng),
        summary: form.summary || undefined
      };

      let finalCategoryId = form.categoryId;
      let finalFandomId = form.fandomId;

      // If user wants to create a new category
      if (showNewCategoryInput && form.newCategoryName.trim()) {
        const categorySlug = form.newCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const newCategory = await adminCreateCategory({
          slug: categorySlug,
          name: form.newCategoryName.trim(),
        }, "dev-admin-token");
        finalCategoryId = String(newCategory.id);
      }

      // If user wants to create a new fandom
      if (showNewFandomInput && form.newFandomName.trim()) {
        const fandomSlug = form.newFandomName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const newFandom = await adminCreateFandom({
          slug: fandomSlug,
          name: form.newFandomName.trim(),
          category_id: Number(finalCategoryId)
        }, "dev-admin-token");
        finalFandomId = String(newFandom.id);
      }

      // Create and link site to fandom
      if (finalFandomId) {
        await createLocationForFandom(Number(finalFandomId), siteData);
      } else {
        throw new Error("Please select or create a fandom");
      }

      setSuccess(true);
      setTimeout(() => {
        const fandom = allFandoms.find(f => f.id === Number(finalFandomId));
        router.push(`/fandoms/${fandom?.slug || finalFandomId}`);
        router.refresh();
      }, 1500);
    } catch (e: any) {
      setErr(e.message || "Failed to create site");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Add UNESCO Site</h1>
        <p className="text-gray-600">Submit a new UNESCO World Heritage Site to the catalog</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
        {success ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Site Added!</h2>
            <p className="text-gray-600">Redirecting to homepage...</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Site Name *
              </label>
              <input
                placeholder="e.g., Skellig Michael"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country *
              </label>
              <input
                placeholder="e.g., Ireland"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={showNewCategoryInput ? "new" : form.categoryId}
                onChange={(e) => {
                  if (e.target.value === "new") {
                    setShowNewCategoryInput(true);
                    setForm({ ...form, categoryId: "" });
                  } else {
                    setShowNewCategoryInput(false);
                    setForm({ ...form, categoryId: e.target.value, newCategoryName: "" });
                  }
                }}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
              >
                <option value="">Select a category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                <option value="new">➕ Create new category...</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Choose the category this location belongs to (Anime, Movies, etc.)
              </p>
            </div>

            {showNewCategoryInput && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Category Name *
                </label>
                <input
                  placeholder="e.g., Movies, Anime, TV Shows"
                  value={form.newCategoryName}
                  onChange={(e) => setForm({ ...form, newCategoryName: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will create a new category
                </p>
              </div>
            )}

            {(form.categoryId || showNewCategoryInput) && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fandom *
                </label>
                <select
                  value={showNewFandomInput ? "new" : form.fandomId}
                  onChange={(e) => {
                    if (e.target.value === "new") {
                      setShowNewFandomInput(true);
                      setForm({ ...form, fandomId: "" });
                    } else {
                      setShowNewFandomInput(false);
                      setForm({ ...form, fandomId: e.target.value, newFandomName: "" });
                    }
                  }}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
                >
                  <option value="">Select a fandom...</option>
                  {filteredFandoms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                  <option value="new">➕ Create new fandom...</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Select an existing fandom or create a new one in this category
                </p>
              </div>
            )}

            {showNewFandomInput && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Fandom Name *
                </label>
                <input
                  placeholder="e.g., My Hero Academia"
                  value={form.newFandomName}
                  onChange={(e) => setForm({ ...form, newFandomName: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will create a new fandom in the selected category
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latitude *
                </label>
                <input
                  placeholder="e.g., 51.771"
                  value={form.lat}
                  onChange={(e) => setForm({ ...form, lat: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitude *
                </label>
                <input
                  placeholder="e.g., -10.541"
                  value={form.lng}
                  onChange={(e) => setForm({ ...form, lng: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Summary (Optional)
              </label>
              <textarea
                placeholder="Describe this UNESCO site..."
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-vertical"
              />
            </div>

            {err && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-700 font-medium">{err}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 rounded-xl bg-gray-900 text-white font-medium hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-md hover:shadow-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving...
                </span>
              ) : (
                "Add Site"
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
