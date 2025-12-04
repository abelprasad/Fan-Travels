"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Search, X, ChevronRight, Home, ArrowLeft, Navigation } from "lucide-react";

interface Site {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
  summary?: string;
  image_url?: string;
}

interface SiteListSidebarProps {
  sites: Site[];
  onSiteClick: (site: Site) => void;
}

export function SiteListSidebar({ sites, onSiteClick }: SiteListSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(true);

  const filteredSites = sites.filter(site =>
    site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    site.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-24 left-4 z-[1000] bg-white dark:bg-gray-800 p-3 rounded-full shadow-xl border border-gray-200 dark:border-gray-700"
      >
        {isOpen ? <X className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <div
        className={`
          fixed lg:sticky top-0 left-0 h-screen lg:h-auto
          w-80 lg:w-96 bg-white dark:bg-gray-800
          border-r border-gray-200 dark:border-gray-700
          shadow-xl lg:shadow-none
          transition-transform duration-300 z-[999]
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Navigation */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-600 to-purple-600">
            <Link
              href="/"
              className="flex items-center gap-2 text-white hover:text-gray-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-bold text-lg">Back to Home</span>
            </Link>
          </div>

          {/* Header */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
              UNESCO Sites
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {filteredSites.length} of {sites.length} sites
            </p>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search sites or countries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
          </div>

          {/* Site List */}
          <div className="flex-1 overflow-y-auto">
            {filteredSites.length === 0 ? (
              <div className="p-8 text-center">
                <MapPin className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p className="text-gray-500 dark:text-gray-400">No sites found</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredSites.map((site) => (
                  <div
                    key={site.id}
                    className="relative group"
                  >
                    <button
                      onClick={() => {
                        onSiteClick(site);
                        // Close sidebar on mobile after clicking
                        if (window.innerWidth < 1024) {
                          setIsOpen(false);
                        }
                      }}
                      className="w-full p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors text-left"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1 min-w-0 pr-8">
                          <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {site.name}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <span>{site.country}</span>
                          </p>
                          {site.summary && (
                            <p className="text-xs text-gray-600 dark:text-gray-500 mt-1 line-clamp-2">
                              {site.summary}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-4 right-4 p-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors opacity-0 group-hover:opacity-100"
                      title="Get Directions"
                    >
                      <Navigation className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
