export const API_URL = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000/api";


export type Site = {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
};

export async function fetchSites(): Promise<Site[]> {
  const res = await fetch(`${API_URL}/sites`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch sites");
  return res.json();
}

export async function createSite(data: {
  name: string;
  country: string;
  lat: number;
  lng: number;
  summary?: string;
}) {
  const res = await fetch(`${API_URL}/sites`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to create site");
  return res.json();
}
