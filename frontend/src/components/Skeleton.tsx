import React from 'react';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton-shimmer rounded-lg ${className}`} aria-hidden="true" />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="flex flex-col w-full gap-7" role="status" aria-label="Loading your car summary">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[#C9A45C]/15">
      <div className="space-y-2.5 flex-1">
        <SkeletonBlock className="h-5 w-44 rounded-full" />
        <SkeletonBlock className="h-10 w-72 max-w-full" />
        <SkeletonBlock className="h-4 w-96 max-w-full" />
      </div>
      <div className="flex gap-2">
        <SkeletonBlock className="h-9 w-24" />
        <SkeletonBlock className="h-9 w-36" />
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="titanium-card p-5 space-y-4 min-h-[168px]">
          <div className="flex justify-between">
            <SkeletonBlock className="h-3.5 w-24" />
            <SkeletonBlock className="h-5 w-16 rounded-full" />
          </div>
          <SkeletonBlock className="h-12 w-24" />
          <SkeletonBlock className="h-3 w-full" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-8 titanium-panel p-6 space-y-4 min-h-[340px]">
        <SkeletonBlock className="h-7 w-52" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SkeletonBlock className="lg:col-span-7 h-60 rounded-xl" />
          <div className="lg:col-span-5 space-y-3">
            <SkeletonBlock className="h-6 w-40" />
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-10 w-full" />
            <SkeletonBlock className="h-16 w-full" />
          </div>
        </div>
      </div>
      <div className="xl:col-span-4 space-y-6">
        <div className="titanium-panel p-6 space-y-3 min-h-[160px]">
          <SkeletonBlock className="h-6 w-40" />
          <SkeletonBlock className="h-12 w-full" />
        </div>
        <div className="titanium-panel p-6 space-y-3 min-h-[180px]">
          <SkeletonBlock className="h-6 w-32" />
          <SkeletonBlock className="h-20 w-full" />
        </div>
      </div>
    </div>
  </div>
);

export const CardGridSkeleton: React.FC<{ count?: number; columns?: string }> = ({
  count = 6,
  columns = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
}) => (
  <div className={`grid ${columns} gap-5`} role="status" aria-label="Loading items">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="titanium-card p-5 space-y-3.5 min-h-[190px]">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
          <SkeletonBlock className="h-5 w-16 rounded-full" />
        </div>
        <SkeletonBlock className="h-6 w-3/4" />
        <SkeletonBlock className="h-4 w-1/2" />
        <SkeletonBlock className="h-3 w-full" />
      </div>
    ))}
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-2.5" role="status" aria-label="Loading table rows">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-[#0E0C0A] border border-[#C9A45C]/12">
        <SkeletonBlock className="h-4 w-28 shrink-0" />
        <SkeletonBlock className="h-4 flex-1" />
        <SkeletonBlock className="h-4 w-20 shrink-0" />
        <SkeletonBlock className="h-6 w-16 rounded-full shrink-0" />
      </div>
    ))}
  </div>
);
