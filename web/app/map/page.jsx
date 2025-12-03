// web/app/map/page.jsx
import dynamic from "next/dynamic";

// Dynamically load the client map component (no SSR)
const GpsMap = dynamic(() => import("../../components/GpsMap"), { ssr: false });

export const metadata = {
  title: "Map | FanTravels",
};

export default function MapPage() {
  return (
    <main style={{ padding: 16 }}>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>FanTravels Map</h1>
      <GpsMap />
    </main>
  );
}
