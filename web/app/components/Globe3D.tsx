"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const GlobeGL = dynamic(() => import("react-globe.gl"), { ssr: false });

interface Site {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
  summary?: string;
  image_url?: string;
}

interface Globe3DProps {
  sites: Site[];
  selectedSite?: Site | null;
}

export default function Globe3D({ sites, selectedSite }: Globe3DProps) {
  const globeEl = useRef<any>();
  const [globeReady, setGlobeReady] = useState(false);

  // Convert sites to points data
  const pointsData = sites.map(site => ({
    lat: site.lat,
    lng: site.lng,
    size: 0.5,
    color: ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'][Math.floor(Math.random() * 6)],
    site: site
  }));

  useEffect(() => {
    if (globeEl.current) {
      setGlobeReady(true);

      // Auto-rotate
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
    }
  }, []);

  useEffect(() => {
    if (selectedSite && globeEl.current && globeReady) {
      // Zoom to selected site
      globeEl.current.pointOfView(
        {
          lat: selectedSite.lat,
          lng: selectedSite.lng,
          altitude: 0.5
        },
        2000 // animation duration in ms
      );
    }
  }, [selectedSite, globeReady]);

  const handlePointClick = (point: any) => {
    if (point.site && globeEl.current) {
      // Zoom to the clicked point
      globeEl.current.pointOfView(
        {
          lat: point.lat,
          lng: point.lng,
          altitude: 0.5
        },
        2000
      );

      // Open site page after zoom
      setTimeout(() => {
        window.open(`/sites/${point.site.id}`, '_blank');
      }, 2000);
    }
  };

  return (
    <div className="w-full h-full bg-black">
      <GlobeGL
        ref={globeEl}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"

        pointsData={pointsData}
        pointLat="lat"
        pointLng="lng"
        pointColor="color"
        pointAltitude={0.01}
        pointRadius={0.3}
        pointLabel={(d: any) => `
          <div style="
            background: rgba(0,0,0,0.9);
            padding: 12px;
            border-radius: 8px;
            color: white;
            max-width: 250px;
          ">
            <div style="font-weight: bold; margin-bottom: 4px;">${d.site.name}</div>
            <div style="font-size: 12px; color: #9ca3af;">${d.site.country}</div>
            ${d.site.summary ? `<div style="font-size: 11px; margin-top: 8px; color: #d1d5db;">${d.site.summary.substring(0, 100)}...</div>` : ''}
            <div style="font-size: 11px; margin-top: 8px; color: #60a5fa;">Click to view details</div>
          </div>
        `}
        onPointClick={handlePointClick}

        atmosphereColor="#3b82f6"
        atmosphereAltitude={0.15}

        animateIn={true}
      />
    </div>
  );
}
