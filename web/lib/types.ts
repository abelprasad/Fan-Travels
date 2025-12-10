export type Post = {
id: string; fandom_id: string; title: string; body: string;
author?: { id?: string; name?: string; avatar_url?: string };
media_url?: string; created_at: string; like_count?: number; comment_count?: number;
};

export type Comment = {
id: string; post_id: string; body: string; created_at: string;
author?: { id?: string; name?: string; avatar_url?: string };
};


export type Location = {
  id: number;
  fandom_id: number;
  name: string;
  country?: string;
  lat: number;
  lng: number;
  summary?: string;
  image_url?: string;
};

export type Review = {
  id: number;
  rating: number; // 1–5
  body?: string;
  created_at: string;
  user_id?: number;
  fandom_id?: number;
  location_id?: number;
};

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

export type UserStats = {
  user_id: number;
  points: number;
  level: number;
  posts_count: number;
  likes_received: number;
  distinct_sites: number;
  current_streak: number;
  longest_streak: number;
};

export type UserBadge = {
  code: string;
  name: string;
  description: string;
  earned_at: string; // ISO date from backend
};

export type LeaderboardEntry = {
  user_id: number;
  points: number;
  level: number;
  posts_count: number;
};
