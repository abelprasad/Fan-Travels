"use client";

import { useEffect, useState } from "react";
import { fetchMyStats } from "../../lib/api";      // ⬅️ adjust if needed
import type { UserStats } from "../../lib/types";  // ⬅️ adjust if needed
import { FaStar, FaBolt } from "react-icons/fa";

const EVENT_NAME = "gamification:updated";

// These should mirror the backend LEVELS thresholds
const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2100, 2800];

function computeProgress(points: number) {
  // Find the current threshold index
  let idx = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (points >= LEVEL_THRESHOLDS[i]) {
      idx = i;
    } else {
      break;
    }
  }

  const currentReq = LEVEL_THRESHOLDS[idx] ?? 0;
  const nextReq =
    LEVEL_THRESHOLDS[idx + 1] ?? (LEVEL_THRESHOLDS[idx] ?? 0) + 500;

  const span = nextReq - currentReq || 1;
  const earned = points - currentReq;
  const ratio = Math.max(0, Math.min(earned / span, 1));

  return {
    levelIndex: idx,
    currentReq,
    nextReq,
    progressRatio: ratio,
    toNext: Math.max(0, nextReq - points),
  };
}

export default function UserStatsPill() {
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await fetchMyStats();
        if (!cancelled) {
          setStats(data);
        }
      } catch (err) {
        console.error("Failed to load stats", err);
      }
    };

    // initial load
    load();

    // listen for explicit gamification updates (e.g., after comment/post)
    const handler = (e: Event) => {
      const custom = e as CustomEvent<UserStats>;
      if (custom.detail && !cancelled) {
        setStats(custom.detail);
      } else {
        // fallback: re-fetch if no detail passed
        load();
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener(EVENT_NAME, handler);
    }

    // periodic refresh as backup (every 10s)
    const intervalId = setInterval(load, 10000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      if (typeof window !== "undefined") {
        window.removeEventListener(EVENT_NAME, handler);
      }
    };
  }, []);

  if (!stats) return null;

  const { progressRatio, currentReq, nextReq, toNext } = computeProgress(
    stats.points
  );

  const progressPercent = Math.round(progressRatio * 100);

  return (
    <div
      className="
      flex items-center gap-4
      px-4 py-2.5
      rounded-2xl
      bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500
      text-white shadow-md shadow-black/25
      border border-white/20
      backdrop-blur-md
      transition-transform hover:scale-105
    "
    >
      {/* Left: Level badge */}
      <div className="flex flex-col items-center justify-center">
        <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-xl">
          <FaStar className="text-yellow-300" />
          <span className="text-sm font-bold">Lv {stats.level}</span>
        </div>
        <span className="mt-1 text-[10px] uppercase tracking-wide text-white/80">
          Fan Level
        </span>
      </div>

      {/* Right: XP & points */}
      <div className="flex flex-col flex-1 min-w-[140px]">
        {/* Points row */}
        <div className="flex items-center justify-between text-xs mb-1">
          <div className="flex items-center gap-1">
            <FaBolt className="text-yellow-300" />
            <span className="font-semibold">{stats.points} pts</span>
          </div>
          <span className="text-[11px] text-white/80">
            {toNext > 0
              ? `${toNext} XP to Lv ${stats.level + 1}`
              : "Max level reached"}
          </span>
        </div>

        {/* XP bar */}
        <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-lime-300/90 shadow-inner transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Small numbers under bar */}
        <div className="mt-0.5 flex items-center justify-between text-[10px] text-white/70">
          <span>{currentReq} XP</span>
          <span>{nextReq} XP</span>
        </div>
      </div>
    </div>
  );
}
