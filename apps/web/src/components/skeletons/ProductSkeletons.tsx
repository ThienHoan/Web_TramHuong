import { Skeleton } from "@/components/ui/skeleton";

const tone = "bg-trad-border-warm/40";

// Shown while a product list (all products / category) is loading.
export function ProductListSkeleton() {
  return (
    <div className="w-full bg-trad-bg-light pb-20" aria-busy="true" aria-label="Đang tải sản phẩm">
      <div className="mx-auto max-w-7xl px-4 pt-28 md:px-8">
        <Skeleton className={`h-4 w-40 ${tone}`} />
        <Skeleton className={`mt-4 h-10 w-2/3 max-w-md ${tone}`} />
        <div className="mt-8 flex gap-3 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className={`h-11 w-28 shrink-0 rounded-full ${tone}`} />
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className={`aspect-[4/5] w-full ${tone}`} />
              <Skeleton className={`h-4 w-3/4 ${tone}`} />
              <Skeleton className={`h-4 w-1/3 ${tone}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Shown while a product detail page is loading.
export function ProductDetailSkeleton() {
  return (
    <div className="w-full bg-trad-bg-light pb-20" aria-busy="true" aria-label="Đang tải sản phẩm">
      <div className="mx-auto max-w-7xl px-4 pt-28 md:px-8">
        <Skeleton className={`h-4 w-56 ${tone}`} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
          <Skeleton className={`aspect-square w-full ${tone}`} />
          <div className="space-y-5">
            <Skeleton className={`h-4 w-32 ${tone}`} />
            <Skeleton className={`h-10 w-4/5 ${tone}`} />
            <Skeleton className={`h-8 w-40 ${tone}`} />
            <Skeleton className={`h-24 w-full ${tone}`} />
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className={`h-11 w-24 ${tone}`} />
              ))}
            </div>
            <Skeleton className={`h-[52px] w-full ${tone}`} />
            <Skeleton className={`h-[52px] w-full ${tone}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
