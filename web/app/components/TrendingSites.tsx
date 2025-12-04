"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchCheckinStats, type CheckinStats } from "../../lib/api";
import { TrendingUp, MapPin, Users } from "lucide-react";

export function TrendingSites() {
  const [stats, setStats] = useState<CheckinStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchCheckinStats(10);
        setStats(data);
      } catch (err) {
        console.error("Failed to load stats:", err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-6 animate-pulse">
          <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
          <div className="h-7 w-48 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700/50 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (stats.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl border border-blue-200 dark:border-gray-700 p-8 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">Trending Destinations</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Most visited sites right now</p>
        </div>
      </div>

      <div className="space-y-3">
        {stats.slice(0, 5).map((stat, index) => {
          const medalColors = [
            "from-yellow-400 to-yellow-600",
            "from-gray-300 to-gray-500",
            "from-amber-600 to-amber-800",
          ];
          const topThree = index < 3;

          return (
            <Link
              key={stat.site_id}
              href={`/sites/${stat.site_id}`}
              className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-lg transition-all"
            >
              {/* Rank Badge */}
              <div
                className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${
                  topThree
                    ? `bg-gradient-to-br ${medalColors[index]} text-white shadow-md`
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
              >
                {index + 1}
              </div>

              {/* Site Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                  {stat.name}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <MapPin className="w-3 h-3" />
                  <span className="truncate">{stat.country}</span>
                </div>
              </div>

              {/* Visit Count */}
              <div className="flex-shrink-0 flex items-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="font-bold text-blue-700 dark:text-blue-300 text-sm">
                  {stat.count}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {stats.length > 5 && (
        <Link
          href="/stats"
          className="mt-4 block text-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
        >
          View all trending destinations →
        </Link>
      )}
    </div>
  );
}
