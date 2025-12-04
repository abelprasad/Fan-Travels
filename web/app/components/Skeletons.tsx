export function HorizontalCardSkeleton() {
  return (
    <div className="flex overflow-hidden rounded-3xl bg-white dark:bg-gray-800 shadow-xl border border-gray-200 dark:border-gray-700 animate-pulse">
      {/* Image Section */}
      <div className="w-2/5 flex-shrink-0 bg-gray-200 dark:bg-gray-700" />

      {/* Content Section */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        {/* Header */}
        <div>
          <div className="w-20 h-5 bg-gray-200 dark:bg-gray-700 rounded-full mb-3" />
          <div className="w-3/4 h-6 bg-gray-200 dark:bg-gray-700 rounded mb-3" />
          <div className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
          <div className="w-2/3 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="w-20 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
    </div>
  );
}

export function NavCardSkeleton() {
  return (
    <div className="block bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
      <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4" />
      <div className="w-24 h-6 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
      <div className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
      <div className="w-2/3 h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
      <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
    </div>
  );
}

export function FandomCardSkeleton() {
  return (
    <div className="group block relative overflow-hidden rounded-2xl shadow-lg animate-pulse">
      <div className="h-64 bg-gray-200 dark:bg-gray-700" />
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="w-20 h-4 bg-gray-300 dark:bg-gray-600 rounded-full mb-3" />
        <div className="w-3/4 h-6 bg-gray-300 dark:bg-gray-600 rounded mb-2" />
        <div className="w-full h-4 bg-gray-300 dark:bg-gray-600 rounded mb-2" />
        <div className="w-2/3 h-4 bg-gray-300 dark:bg-gray-600 rounded" />
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gray-200 dark:bg-gray-800 p-8 sm:p-16 mb-12 shadow-2xl min-h-[600px] flex items-center animate-pulse">
      <div className="relative z-10 w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="h-16 w-96 bg-gray-300 dark:bg-gray-700 rounded-2xl mx-auto mb-6" />
          <div className="h-6 w-2/3 bg-gray-300 dark:bg-gray-700 rounded mx-auto mb-3" />
          <div className="h-6 w-1/2 bg-gray-300 dark:bg-gray-700 rounded mx-auto" />
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-10">
          <div className="h-14 bg-gray-300 dark:bg-gray-700 rounded-xl" />
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 justify-center">
          <div className="h-16 w-56 bg-gray-300 dark:bg-gray-700 rounded-2xl" />
          <div className="h-16 w-44 bg-gray-300 dark:bg-gray-700 rounded-2xl" />
          <div className="h-16 w-44 bg-gray-300 dark:bg-gray-700 rounded-2xl" />
        </div>
      </div>
    </section>
  );
}

export function CheckinListSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 w-40 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded-full" />
      </div>

      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
          >
            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-full flex-shrink-0" />
            <div className="flex-1">
              <div className="w-32 h-4 bg-gray-200 dark:bg-gray-600 rounded mb-2" />
              <div className="w-40 h-3 bg-gray-200 dark:bg-gray-600 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
