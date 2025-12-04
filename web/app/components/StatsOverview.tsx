"use client";

import { useEffect, useState } from "react";
import { fetchSites, fetchFandoms, fetchCheckinStats } from "../../lib/api";
import { MapPin, Theater, TrendingUp, Globe } from "lucide-react";

export function StatsOverview() {
  const [stats, setStats] = useState({
    totalSites: 0,
    totalFandoms: 0,
    totalCheckins: 0,
    totalCountries: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [sites, fandoms, checkinStats] = await Promise.all([
          fetchSites(),
          fetchFandoms(),
          fetchCheckinStats(100),
        ]);

        // Count unique countries
        const countries = new Set(sites.map((s) => s.country));

        setStats({
          totalSites: sites.length,
          totalFandoms: fandoms.length,
          totalCheckins: checkinStats.reduce((sum, stat) => sum + stat.count, 0),
          totalCountries: countries.size,
        });
      } catch (err) {
        console.error("Failed to load stats:", err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const statCards = [
    {
      label: "UNESCO Sites",
      value: stats.totalSites,
      icon: <MapPin className="w-6 h-6" />,
      gradient: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      textColor: "text-blue-600 dark:text-blue-400",
    },
    {
      label: "Fandoms",
      value: stats.totalFandoms,
      icon: <Theater className="w-6 h-6" />,
      gradient: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      textColor: "text-purple-600 dark:text-purple-400",
    },
    {
      label: "Check-ins",
      value: stats.totalCheckins,
      icon: <TrendingUp className="w-6 h-6" />,
      gradient: "from-green-500 to-emerald-500",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      textColor: "text-green-600 dark:text-green-400",
    },
    {
      label: "Countries",
      value: stats.totalCountries,
      icon: <Globe className="w-6 h-6" />,
      gradient: "from-orange-500 to-red-500",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      textColor: "text-orange-600 dark:text-orange-400",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse"
          >
            <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-2xl mb-4" />
            <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
            <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((card, index) => (
        <div
          key={index}
          className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl hover:border-transparent transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
        >
          {/* Gradient background on hover */}
          <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />

          <div className="relative">
            {/* Icon */}
            <div className={`w-12 h-12 ${card.bgColor} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${card.textColor}`}>
              {card.icon}
            </div>

            {/* Value */}
            <div className={`text-3xl font-black ${card.textColor} mb-1`}>
              {card.value.toLocaleString()}
            </div>

            {/* Label */}
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {card.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
