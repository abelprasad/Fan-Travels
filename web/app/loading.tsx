import { HeroSkeleton, NavCardSkeleton, HorizontalCardSkeleton } from "./components/Skeletons";

export default function Loading() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Skeleton */}
      <HeroSkeleton />

      {/* Quick Navigation Cards Skeleton */}
      <section className="mb-12">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-6 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <NavCardSkeleton key={i} />
          ))}
        </div>
      </section>

      {/* Featured Sites Skeleton */}
      <section>
        <div className="flex justify-between items-baseline mb-8 animate-pulse">
          <div>
            <div className="h-9 w-64 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
            <div className="h-5 w-80 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
          <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <HorizontalCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </main>
  );
}
