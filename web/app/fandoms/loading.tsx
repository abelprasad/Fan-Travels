import { FandomCardSkeleton } from "../components/Skeletons";

export default function Loading() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 animate-pulse">
        <div className="h-9 w-64 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
        <div className="h-5 w-96 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>

      {/* Filters Skeleton */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-8 shadow-sm animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4">
          <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          <div className="h-12 w-32 bg-gray-200 dark:bg-gray-700 rounded-xl" />

          <div className="md:col-span-2 flex gap-2 flex-wrap">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 w-24 bg-gray-200 dark:bg-gray-700 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Results Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <FandomCardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
}
