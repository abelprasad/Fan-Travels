// app/map/page.tsx
import { fetchSites } from "../../lib/api";
import { MapPageClient } from "./MapPageClient";

export default async function MapPage() {
  let sites = [];
  try {
    sites = await fetchSites();
  } catch (error) {
    console.error("Failed to fetch sites:", error);
  }

  const countries = new Set(sites.map(s => s.country));

  return <MapPageClient sites={sites} countries={countries.size} />;
}
