"use client";

import { useEffect, useState } from "react";
import { fetchMyBadges } from "../../lib/api";
import type { UserBadge } from "../../lib/types";

export default function BadgesPage() {
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchMyBadges()
      .then((data) => {
        if (!cancelled) setBadges(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message ?? "Failed to load badges");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <p className="text-sm text-gray-500">Loading your badges…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <p className="text-sm text-red-500">{error}</p>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Your Badges</h1>

      {badges.length === 0 ? (
        <p className="text-sm text-gray-500">
          You haven&apos;t earned any badges yet. Start posting, commenting, and
          checking in to unlock some!
        </p>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-4">
          {badges.map((b) => (
            <li
              key={`${b.code}-${b.earned_at}`}
              className="border rounded-lg p-4 flex flex-col gap-1 bg-white shadow-sm"
            >
              <span className="font-semibold text-gray-900">{b.name}</span>
              <span className="text-xs text-gray-600">{b.description}</span>
              <span className="text-xs text-gray-400 mt-1">
                Earned{" "}
                {new Date(b.earned_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
