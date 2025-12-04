"use client";

import { useEffect, useState } from "react";
import { fetchCheckins, type Checkin } from "../../lib/api";
import { MapPin, Users } from "lucide-react";

type CheckinListProps = {
  siteId: number;
};

export function CheckinList({ siteId }: CheckinListProps) {
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCheckins = async () => {
      try {
        const data = await fetchCheckins(undefined, siteId, 1, 10);
        setCheckins(data);
      } catch (err) {
        setError("Failed to load check-ins");
      } finally {
        setLoading(false);
      }
    };

    loadCheckins();
  }, [siteId]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Check-ins</h2>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  if (error) {
    return null;
  }

  if (checkins.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Check-ins</h2>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
          No check-ins yet. Be the first to visit!
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Check-ins</h2>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full">
          <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
            {checkins.length} {checkins.length === 1 ? 'visit' : 'visits'}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {checkins.slice(0, 5).map((checkin) => (
          <div
            key={checkin.id}
            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600"
          >
            <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                Visitor checked in
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {new Date(checkin.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {checkins.length > 5 && (
        <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
          +{checkins.length - 5} more {checkins.length - 5 === 1 ? 'check-in' : 'check-ins'}
        </div>
      )}
    </div>
  );
}
