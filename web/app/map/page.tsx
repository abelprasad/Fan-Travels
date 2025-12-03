// app/map/page.tsx
import { fetchSites } from "../../lib/api";
import dynamic from "next/dynamic";

const WorldMap = dynamic(() => import("../components/WorldMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[600px] bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center rounded-2xl">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-pulse">🗺️</div>
        <p className="text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
});

export default async function MapPage() {
  let sites = [];
  try {
    sites = await fetchSites();
  } catch (error) {
    console.error("Failed to fetch sites:", error);
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Interactive Map</h1>
        <p className="text-gray-600">
          Explore {sites.length} UNESCO World Heritage Site{sites.length !== 1 ? "s" : ""} around
          the globe
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm p-4">
        <div className="h-[600px]">
          <WorldMap sites={sites} />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="text-3xl mb-3">📍</div>
          <h3 className="font-semibold text-gray-900 mb-2">Click on Markers</h3>
          <p className="text-sm text-gray-600">
            Click any marker to view site details and navigate to the full page
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="text-3xl mb-3">🔍</div>
          <h3 className="font-semibold text-gray-900 mb-2">Zoom & Pan</h3>
          <p className="text-sm text-gray-600">
            Use your mouse or touch to explore different regions of the world
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="text-3xl mb-3">➕</div>
          <h3 className="font-semibold text-gray-900 mb-2">Add New Sites</h3>
          <p className="text-sm text-gray-600">
            Contribute by adding new UNESCO sites to the map
          </p>
        </div>
      </div>
    </main>
  );
}
