"use client";

import { useEffect, useState } from "react";
import { fetchSite, fetchPostsBySite, type Site, type Post } from "../../../lib/api";
import PostCreate from "../../components/PostCreate";
import PostCard from "../../components/PostCard";
import { useParams } from "next/navigation";

export default function SitePage() {
  const params = useParams();
  const siteId = Number(params.id);

  const [site, setSite] = useState<Site | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [siteData, postsData] = await Promise.all([
        fetchSite(siteId),
        fetchPostsBySite(siteId),
      ]);
      setSite(siteData);
      setPosts(postsData);
    } catch (err) {
      console.error("Failed to load site data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [siteId]);

  const handlePostCreated = () => {
    // Reload posts after creating a new one
    loadData();
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center text-red-600">Site not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <header className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{site.name}</h1>
        <div className="text-gray-600 flex items-center gap-2">
          <span>📍</span>
          <span>{site.country}</span>
        </div>
        {site.summary && (
          <p className="mt-4 text-gray-700">{site.summary}</p>
        )}
      </header>

      <PostCreate siteId={siteId} onPostCreated={handlePostCreated} />

      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
            No posts yet. Be the first to share your experience!
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
