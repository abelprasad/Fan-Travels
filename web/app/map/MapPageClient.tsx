"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { SiteListSidebar } from "../components/SiteListSidebar";

const WorldMap = dynamic(() => import("../components/WorldMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-pulse">🗺️</div>
        <p className="text-gray-600 dark:text-gray-400">Loading map...</p>
      </div>
    </div>
  ),
});

interface Site {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
  summary?: string;
  image_url?: string;
}

interface MapPageClientProps {
  sites: Site[];
  countries: number;
}

export function MapPageClient({ sites, countries }: MapPageClientProps) {
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);

  return (
    <>
      <style jsx global>{`
        body, html {
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          height: 100vh !important;
          width: 100vw !important;
        }
        .leaflet-container {
          background: #000000 !important;
        }

        .leaflet-tile-pane {
          opacity: 0.95;
          filter: brightness(0.9);
        }

        /* Make Earth look more globe-like */
        .leaflet-container .leaflet-pane {
          border-radius: 0;
        }
      `}</style>
      <div className="fixed inset-0 flex overflow-hidden">
        {/* Sidebar */}
        <SiteListSidebar sites={sites} onSiteClick={setSelectedSite} />

        {/* Map - Full Right Side */}
        <div className="flex-1 h-screen w-full overflow-hidden">
          <WorldMap sites={sites} selectedSite={selectedSite} />
        </div>
      </div>
    </>
  );
}
