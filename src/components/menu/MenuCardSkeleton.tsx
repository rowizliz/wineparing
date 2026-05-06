'use client';

export function MenuCardSkeleton() {
  return (
    <div className="rounded-2xl bg-white border border-border/80 overflow-hidden">
      <div className="flex gap-0">
        {/* Image skeleton: matches MenuCard responsive sizes */}
        <div className="shrink-0 w-[88px] min-h-[110px] md:w-[130px] md:min-h-[150px] lg:w-[160px] lg:min-h-[170px] skeleton-shimmer" />
        <div className="flex-1 min-w-0 p-3 md:p-4 lg:p-5 flex flex-col justify-between">
          <div className="space-y-2">
            {/* Title */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-1.5">
                <div className="h-4 md:h-5 w-3/4 rounded-md skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded skeleton-shimmer" />
              </div>
              <div className="h-7 md:h-8 w-20 md:w-24 rounded-lg skeleton-shimmer shrink-0" />
            </div>
            {/* Description */}
            <div className="space-y-1.5 mt-1">
              <div className="h-3 w-full rounded skeleton-shimmer" />
              <div className="h-3 w-2/3 rounded skeleton-shimmer" />
            </div>
          </div>
          {/* Footer: tags + button */}
          <div className="flex items-center gap-2 mt-3">
            <div className="h-5 w-12 rounded-full skeleton-shimmer" />
            <div className="hidden md:block h-5 w-12 rounded-full skeleton-shimmer" />
            <div className="h-8 w-20 md:h-9 md:w-24 rounded-full skeleton-shimmer ml-auto" />
          </div>
        </div>
      </div>
    </div>
  );
}
