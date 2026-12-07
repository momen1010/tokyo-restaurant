export default function MenuSkeleton() {
  return (
    <div className="container-page space-y-8 py-8" role="status" aria-label="جاري تحميل المنيو">
      <div className="h-7 w-40 animate-pulse rounded bg-coal-soft" />
      <div className="space-y-2 sm:hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border border-coal-line bg-coal p-2.5">
            <div className="h-[88px] w-[88px] shrink-0 animate-pulse rounded-md bg-coal-soft" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 animate-pulse rounded bg-coal-soft" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-coal-soft" />
              <div className="h-4 w-1/4 animate-pulse rounded bg-coal-soft" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-lg border border-coal-line bg-coal">
            <div className="aspect-[4/3] animate-pulse bg-coal-soft" />
            <div className="space-y-3 p-4">
              <div className="h-5 w-2/3 animate-pulse rounded bg-coal-soft" />
              <div className="h-4 w-full animate-pulse rounded bg-coal-soft" />
              <div className="h-10 w-full animate-pulse rounded-pill bg-coal-soft" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
