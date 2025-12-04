"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, forwardRef, useImperativeHandle, useState } from "react";
import { useTheme } from "next-themes";

// Color palette for markers
const markerColors = [
  '#3B82F6', // blue
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#F59E0B', // amber
  '#10B981', // emerald
  '#06B6D4', // cyan
  '#F97316', // orange
  '#6366F1', // indigo
];

// Custom marker icon with better styling
const createCustomIcon = (color: string) => {
  const svgIcon = `
    <svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="shadow-${color}" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
          <feOffset dx="0" dy="2" result="offsetblur"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.3"/>
          </feComponentTransfer>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M16 0C7.2 0 0 7.2 0 16c0 11 16 26 16 26s16-15 16-26c0-8.8-7.2-16-16-16z"
            fill="${color}" filter="url(#shadow-${color})"/>
      <circle cx="16" cy="16" r="6" fill="white" opacity="0.9"/>
    </svg>
  `;

  return L.divIcon({
    html: svgIcon,
    className: 'custom-marker-icon',
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42]
  });
};

export interface Site {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
  summary?: string;
  image_url?: string;
}

function DynamicTileLayer() {
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      maxZoom={19}
    />
  );
}

export interface WorldMapRef {
  flyToSite: (lat: number, lng: number) => void;
}

interface WorldMapProps {
  sites: Site[];
  selectedSite?: Site | null;
}

function MapController({ selectedSite }: { selectedSite?: Site | null }) {
  const map = useMap();

  useEffect(() => {
    if (selectedSite) {
      map.flyTo([selectedSite.lat, selectedSite.lng], 12, {
        duration: 1.5
      });
    }
  }, [selectedSite, map]);

  return null;
}

export default function WorldMap({ sites, selectedSite }: WorldMapProps) {
  useEffect(() => {
    // Fix for Leaflet in Next.js
    if (typeof window !== 'undefined') {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
    }
  }, []);

  return (
    <div className="w-full h-screen">
      <style jsx global>{`
        .custom-marker-icon {
          background: none;
          border: none;
        }

        .leaflet-container {
          height: 100vh !important;
          width: 100% !important;
          background: radial-gradient(ellipse at center, #0f1729 0%, #000000 100%) !important;
        }

        .dark .leaflet-container {
          background: radial-gradient(ellipse at center, #0a0e1a 0%, #000000 100%) !important;
        }

        /* Add stars effect */
        .leaflet-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image:
            radial-gradient(2px 2px at 20px 30px, white, transparent),
            radial-gradient(2px 2px at 60px 70px, white, transparent),
            radial-gradient(1px 1px at 50px 50px, white, transparent),
            radial-gradient(1px 1px at 130px 80px, white, transparent),
            radial-gradient(2px 2px at 90px 10px, white, transparent);
          background-size: 200px 200px;
          background-repeat: repeat;
          opacity: 0.5;
          pointer-events: none;
          z-index: 1;
        }

        .custom-leaflet-popup .leaflet-popup-content-wrapper {
          border-radius: 16px;
          padding: 0;
          overflow: hidden;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          min-width: 280px;
        }

        .custom-leaflet-popup .leaflet-popup-content {
          margin: 0;
          min-width: 280px;
        }

        .custom-leaflet-popup .leaflet-popup-tip {
          background: white;
        }

        .popup-image-container {
          width: 100%;
          height: 160px;
          overflow: hidden;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .popup-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .popup-image:hover {
          transform: scale(1.05);
        }

        .popup-content {
          padding: 16px;
          background: white;
        }

        .popup-title {
          font-size: 18px;
          font-weight: 800;
          color: #1f2937;
          margin: 0 0 8px 0;
          line-height: 1.3;
        }

        .popup-country {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #6b7280;
          margin: 0 0 12px 0;
        }

        .popup-country svg {
          color: #3b82f6;
          flex-shrink: 0;
        }

        .popup-summary {
          font-size: 13px;
          color: #4b5563;
          line-height: 1.5;
          margin: 0 0 16px 0;
        }

        .popup-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 20px;
          background: #3b82f6;
          color: white;
          text-decoration: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          transition: all 0.2s ease;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
        }

        .popup-link:hover {
          background: #2563eb;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.5);
        }

        .popup-directions-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 10px 12px;
          background: #10b981;
          color: white;
          text-decoration: none;
          border-radius: 10px;
          transition: all 0.2s ease;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
        }

        .popup-directions-link:hover {
          background: #059669;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.5);
        }

        .dark .popup-title {
          color: white;
        }

        .dark .popup-content {
          background: #1f2937;
        }

        .dark .custom-leaflet-popup .leaflet-popup-content-wrapper {
          background: #1f2937;
        }

        .dark .custom-leaflet-popup .leaflet-popup-tip {
          background: #1f2937;
        }

        .dark .popup-summary {
          color: #9ca3af;
        }

        .dark .popup-country {
          color: #9ca3af;
        }
      `}</style>

      <MapContainer
        center={[15, 0]}
        zoom={1.8}
        minZoom={1}
        maxZoom={18}
        worldCopyJump={true}
        style={{
          height: "100%",
          width: "100%",
          background: "transparent"
        }}
        className="z-0"
      >
        <DynamicTileLayer />
        <MapController selectedSite={selectedSite} />

        {sites.map((site, index) => {
          const color = markerColors[index % markerColors.length];
          const icon = createCustomIcon(color);

          return (
            <Marker
              key={site.id}
              position={[site.lat, site.lng]}
              icon={icon}
            >
              <Popup className="custom-leaflet-popup">
                <div>
                  {site.image_url && (
                    <div className="popup-image-container">
                      <img
                        src={site.image_url}
                        alt={site.name}
                        className="popup-image"
                      />
                    </div>
                  )}
                  <div className="popup-content">
                    <h3 className="popup-title">{site.name}</h3>
                    <p className="popup-country">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                      {site.country}
                    </p>
                    {site.summary && (
                      <p className="popup-summary">
                        {site.summary.substring(0, 120)}
                        {site.summary.length > 120 ? '...' : ''}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Link
                        href={`/sites/${site.id}`}
                        className="popup-link flex-1"
                      >
                        View Details
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 12h14"></path>
                          <path d="m12 5 7 7-7 7"></path>
                        </svg>
                      </Link>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="popup-directions-link"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
