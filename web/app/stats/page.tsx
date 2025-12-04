"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchCheckinStats, fetchSites, fetchFandoms, type CheckinStats } from "../../lib/api";
import { TrendingUp, MapPin, Users, Globe, Trophy, Award } from "lucide-react";

export default function StatsPage() {
  const [stats, setStats] = useState<CheckinStats[]>([]);
  const [totalSites, setTotalSites] = useState(0);
  const [totalFandoms, setTotalFandoms] = useState(0);
  const [totalCountries, setTotalCountries] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [checkinData, sitesData, fandomsData] = await Promise.all([
          fetchCheckinStats(50),
          fetchSites(),
          fetchFandoms(),
        ]);

        const countries = new Set(sitesData.map((s) => s.country));

        setStats(checkinData);
        setTotalSites(sitesData.length);
        setTotalFandoms(fandomsData.length);
        setTotalCountries(countries.size);
      } catch (err) {
        console.error("Failed to load stats:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const totalCheckins = stats.reduce((sum, stat) => sum + stat.count, 0);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-2">Community Statistics</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">Explore the most popular destinations and trending sites</p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl p-6 text-white shadow-xl">
          <MapPin className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-4xl font-black mb-1">{totalSites.toLocaleString()}</div>
          <div className="text-sm font-medium opacity-90">UNESCO Sites</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-6 text-white shadow-xl">
          <Trophy className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-4xl font-black mb-1">{totalFandoms.toLocaleString()}</div>
          <div className="text-sm font-medium opacity-90">Fandoms</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-3xl p-6 text-white shadow-xl">
          <TrendingUp className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-4xl font-black mb-1">{totalCheckins.toLocaleString()}</div>
          <div className="text-sm font-medium opacity-90">Total Check-ins</div>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl p-6 text-white shadow-xl">
          <Globe className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-4xl font-black mb-1">{totalCountries.toLocaleString()}</div>
          <div className="text-sm font-medium opacity-90">Countries</div>
        </div>
      </div>

      {/* Top 20 Most Visited Sites */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 p-8 shadow-xl mb-12">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
            <Award className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Top Destinations</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">Most visited UNESCO sites of all time</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-20 bg-gray-100 dark:bg-gray-700/50 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4">
            {stats.map((stat, index) => {
              const medalColors = [
                { bg: "bg-gradient-to-br from-yellow-400 to-yellow-600", text: "text-white" },
                { bg: "bg-gradient-to-br from-gray-300 to-gray-500", text: "text-white" },
                { bg: "bg-gradient-to-br from-amber-600 to-amber-800", text: "text-white" },
              ];
              const topThree = index < 3;
              const rankStyle = topThree
                ? medalColors[index]
                : { bg: "bg-gray-100 dark:bg-gray-700", text: "text-gray-600 dark:text-gray-400" };

              return (
                <Link
                  key={stat.site_id}
                  href={`/sites/${stat.site_id}`}
                  className="group flex items-center gap-5 p-5 bg-gray-50 dark:bg-gray-900/50 rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-all hover:shadow-lg"
                >
                  {/* Rank */}
                  <div className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-md ${rankStyle.bg} ${rankStyle.text}`}>
                    {topThree && (
                      <Trophy className="w-6 h-6 absolute" />
                    )}
                    <span className={topThree ? "relative z-10 drop-shadow" : ""}>{index + 1}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1 truncate">
                      {stat.name}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                      <MapPin className="w-4 h-4" />
                      <span className="truncate">{stat.country}</span>
                    </div>
                  </div>

                  {/* Check-ins Count */}
                  <div className="flex-shrink-0 text-right">
                    <div className="flex items-center gap-2 px-4 py-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl">
                      <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <div>
                        <div className="font-black text-xl text-blue-700 dark:text-blue-300">
                          {stat.count}
                        </div>
                        <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                          {stat.count === 1 ? 'visit' : 'visits'}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Back to Home */}
      <div className="text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-bold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors shadow-xl"
        >
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}
