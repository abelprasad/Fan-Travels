// lib/api.ts

// --- Base ---
export const API_URL =
  process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000/api";

// Helper to get the base URL without /api
export const API_BASE = API_URL.replace(/\/api$/, "");

// Small helper to add Authorization header from localStorage (JWT)
function authHeaders(base: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...base };

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
}


// ======================
// Sites (UNESCO catalog)
// ======================
export type Site = {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
  summary?: string;
  image_url?: string;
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
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create site");
  return res.json();
}

export async function fetchSite(id: number): Promise<Site> {
  const res = await fetch(`${API_URL}/sites/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch site");
  return res.json();
}

// ======================
// Posts (attached to Sites)
// ======================
export type PostPhoto = { id: number; post_id: number; file_key: string };

export type Post = {
  id: number;
  site_id: number;
  caption?: string | null;
  created_at: string;
  photos: PostPhoto[];
  site: Site;
};

export type PostCreated = {
  post_id: number;
  upload_urls: { key: string; put_url: string }[];
};

export async function fetchPostsBySite(
  siteId: number,
  page = 1,
  size = 50
): Promise<Post[]> {
  const res = await fetch(
    `${API_URL}/posts?site_id=${siteId}&page=${page}&size=${size}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Failed to fetch posts");
  return res.json();
}

export async function fetchPosts(page = 1, size = 50): Promise<Post[]> {
  const res = await fetch(`${API_URL}/posts?page=${page}&size=${size}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch posts");
  return res.json();
}

export async function fetchPost(id: number): Promise<Post> {
  const res = await fetch(`${API_URL}/posts/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch post");
  return res.json();
}

export async function createPost(data: {
  site_id: number;
  caption?: string | null;
  photos?: number; // default 0 if no uploads yet
}): Promise<PostCreated> {
  const payload = { photos: 0, ...data };
  const res = await fetch(`${API_URL}/posts`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}


export async function uploadPostPhoto(
  postId: number,
  file: File
): Promise<{ file_key: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/posts/${postId}/photo-upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ======================
// Post comments (by post_id)
// ======================
export type PostComment = {
  id: number;
  post_id: number;
  user_id: number;
  body: string;
  is_hidden: boolean;
  created_at: string;
  user: {
    id: number;
    username: string;
  };
};

export async function fetchComments(
  postId: number,
  page = 1,
  size = 50
): Promise<PostComment[]> {
  const res = await fetch(
    `${API_URL}/comments?post_id=${postId}&page=${page}&size=${size}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Failed to fetch comments");
  return res.json();
}

function mapPostCommentToComment(pc: PostComment): Comment {
  return {
    id: String(pc.id),
    post_id: String(pc.post_id),
    body: pc.body,
    created_at: pc.created_at,
    author: pc.user
      ? {
          id: String(pc.user.id),
          name: pc.user.username,
          avatar_url: undefined, // you can wire this later if you add it
        }
      : undefined,
  };
}

// High-level helper for the frontend
export async function getComments(postId: string): Promise<Comment[]> {
  // backend expects a number, your component uses string → convert here
  const raw = await fetchComments(Number(postId));
  return raw.map(mapPostCommentToComment);
}


export async function createComment(data: {
  post_id: number;
  body: string;
}): Promise<PostComment> {
  const res = await fetch(`${API_URL}/comments`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}


// ======================
// Fandoms + Locations under a fandom
// ======================
export type Category = { id: number; slug: string; name: string };
export type Fandom = {
  id: number;
  slug: string;
  name: string;
  description?: string;
  cover_image_url?: string;
  category_id?: number | null;
  category?: Category | null;
};

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${API_URL}/categories`, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Admin create category (send X-Admin-Token header)
export async function adminCreateCategory(
  data: { slug: string; name: string },
  adminToken: string
): Promise<Category> {
  const res = await fetch(`${API_URL}/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": adminToken,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchFandoms(
  q = "",
  category?: string | number
): Promise<Fandom[]> {
  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (
    category !== undefined &&
    category !== null &&
    `${category}`.trim() !== ""
  ) {
    qs.set("category", String(category));
  }
  const url = `${API_URL}/fandoms${qs.toString() ? `?${qs}` : ""}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch fandoms");
  return res.json();
}

export async function fetchFandomBySlug(slug: string): Promise<Fandom> {
  const res = await fetch(`${API_URL}/fandoms/${slug}`, { cache: "no-store" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch fandom: ${res.status} ${text}`);
  }
  return res.json();
}

// Admin create fandom (send X-Admin-Token header)
export async function adminCreateFandom(
  data: {
    slug: string;
    name: string;
    description?: string;
    cover_image_url?: string;
    category_id?: number | null;
  },
  adminToken: string
): Promise<Fandom> {
  const res = await fetch(`${API_URL}/fandoms`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": adminToken,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Admin update fandom (send X-Admin-Token header)
export async function adminUpdateFandom(
  fandomId: number,
  data: { slug: string; name: string; description?: string; cover_image_url?: string; category_id?: number | null },
  adminToken: string
): Promise<Fandom> {
  const res = await fetch(`${API_URL}/fandoms/${fandomId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": adminToken,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Admin upload fandom image
export async function uploadFandomImage(
  fandomId: number,
  file: File,
  adminToken: string
): Promise<{ file_key: string; fandom: Fandom }> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/fandoms/${fandomId}/image-upload`, {
    method: "POST",
    headers: {
      "X-Admin-Token": adminToken,
    },
    body: formData,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// locations tied to a fandom
export async function fetchLocationsByFandom(
  fandomId: number,
  q = ""
): Promise<Site[]> {
  const url = q
    ? `${API_URL}/fandoms/${fandomId}/locations?q=${encodeURIComponent(q)}`
    : `${API_URL}/fandoms/${fandomId}/locations`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch locations");
  return res.json();
}

// user flow: create location and attach to fandom in one step
export async function createLocationForFandom(
  fandomId: number,
  data: {
    name: string;
    country: string;
    lat: number;
    lng: number;
    summary?: string;
  }
): Promise<Site> {
  const res = await fetch(`${API_URL}/fandoms/${fandomId}/locations:new`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// optional: attach existing site
export async function attachExistingLocation(
  fandomId: number,
  siteId: number
): Promise<Site[]> {
  const res = await fetch(`${API_URL}/fandoms/${fandomId}/locations/attach`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ site_id: siteId }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

import type { UserStats, UserBadge, LeaderboardEntry, Comment } from "./types";

// --- Gamification ---

export async function fetchMyStats(): Promise<UserStats> {
  const res = await fetch(`${API_URL}/gamification/me/stats`, {
    cache: "no-store",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchMyBadges(): Promise<UserBadge[]> {
  const res = await fetch(`${API_URL}/gamification/me/badges`, {
    cache: "no-store",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const res = await fetch(`${API_URL}/gamification/leaderboard`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Optional: manual custom events if you ever need them from the frontend
export async function sendGamificationEvent(
  type: string,
  siteSlug?: string
): Promise<void> {
  const res = await fetch(`${API_URL}/gamification/events`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ type, site_slug: siteSlug }),
  });
  if (!res.ok) throw new Error(await res.text());
}

// ======================
// Check-ins (GPS location visits)
// ======================
export type Checkin = {
  id: number;
  user_id: number;
  site_id: number;
  lat: number;
  lng: number;
  created_at: string;
};

export type CheckinStats = {
  site_id: number;
  name: string;
  country: string;
  count: number;
};

export async function createCheckin(data: {
  site_id: number;
  lat: number;
  lng: number;
}): Promise<Checkin> {
  const res = await fetch(`${API_URL}/checkins`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    if (res.status === 409) {
      throw new Error("You have already checked in to this site.");
    }
    throw new Error(await res.text());
  }
  return res.json();
}

export async function fetchCheckins(
  userId?: number,
  siteId?: number,
  page = 1,
  size = 50
): Promise<Checkin[]> {
  const qs = new URLSearchParams({ page: String(page), size: String(size) });
  if (userId !== undefined) qs.set("user_id", String(userId));
  if (siteId !== undefined) qs.set("site_id", String(siteId));

  const res = await fetch(`${API_URL}/checkins?${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch check-ins");
  return res.json();
}

export async function fetchCheckinStats(
  limit = 20
): Promise<CheckinStats[]> {
  const res = await fetch(
    `${API_URL}/checkins/stats/by-site?limit=${limit}`,
    {
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error("Failed to fetch check-in stats");
  return res.json();
}

// -----------------------------
// Aggregate API helper object
// -----------------------------
export const api = {
  // sites
  fetchSites,
  createSite,
  fetchSite,

  // posts
  fetchPostsBySite,
  fetchPosts,
  fetchPost,
  createPost,
  uploadPostPhoto,

  // comments
  fetchComments,  // low-level
  getComments,    // high-level used by CommentList
  createComment,

  // fandoms / categories / locations
  fetchCategories,
  adminCreateCategory,
  fetchFandoms,
  fetchFandomBySlug,
  adminCreateFandom,
  fetchLocationsByFandom,
  createLocationForFandom,
  attachExistingLocation,

  // gamification
  fetchMyStats,
  fetchMyBadges,
  fetchLeaderboard,
  sendGamificationEvent,

  // check-ins
  createCheckin,
  fetchCheckins,
  fetchCheckinStats,
};

