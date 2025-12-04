"use client";

import { useEffect, useState } from "react";
import { fetchSite, fetchPostsBySite, type Site, type Post } from "../../../lib/api";
import PostCreate from "../../components/PostCreate";
import PostCard from "../../components/PostCard";
import { CheckinButton } from "../../components/CheckinButton";
import { CheckinList } from "../../components/CheckinList";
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
        <div className="text-center text-gray-500 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center text-red-600 dark:text-red-400">Site not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <header className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{site.name}</h1>
            <div className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <span>📍</span>
              <span>{site.country}</span>
            </div>
          </div>
          <CheckinButton siteId={siteId} siteName={site.name} />
        </div>
        {site.summary && (
          <p className="mt-4 text-gray-700 dark:text-gray-300">{site.summary}</p>
        )}
      </header>

      <CheckinList siteId={siteId} />

      <PostCreate siteId={siteId} onPostCreated={handlePostCreated} />

      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
            No posts yet. Be the first to share your experience!
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}
