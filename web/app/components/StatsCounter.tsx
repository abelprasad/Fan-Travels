"use client";

import { useEffect, useState } from "react";

type StatsCounterProps = {
  icon: React.ReactNode;
  count: number;
  label: string;
};

export function StatsCounter({ icon, count, label }: StatsCounterProps) {
  const [displayCount, setDisplayCount] = useState(0);

  useEffect(() => {
    if (count === 0) return;

    const duration = 2000; // 2 seconds
    const steps = 60;
    const increment = count / steps;
    const stepDuration = duration / steps;

    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= count) {
        setDisplayCount(count);
        clearInterval(timer);
      } else {
        setDisplayCount(Math.floor(current));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [count]);

  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20 shadow-lg hover:bg-white/20 transition-all transform hover:scale-105">
      <div className="flex justify-center mb-2 text-white/90">{icon}</div>
      <div className="text-3xl sm:text-4xl font-black text-white mb-1">
        {displayCount.toLocaleString()}
      </div>
      <div className="text-sm font-medium text-white/80">{label}</div>
    </div>
  );
}
