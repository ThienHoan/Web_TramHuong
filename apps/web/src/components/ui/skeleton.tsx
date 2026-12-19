import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  )
}

// Product Card Skeleton - Matches the product card layout
function ProductCardSkeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    >
      <div className="aspect-square w-full overflow-hidden rounded-md bg-accent">
        <Skeleton className="h-full w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  )
}

// Hero Section Skeleton
function HeroSkeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("space-y-6", className)}
      {...props}
    >
      <div className="aspect-[3/2] w-full overflow-hidden rounded-2xl bg-accent">
        <Skeleton className="h-full w-full" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}

// Category/Blog Skeleton
function CategorySkeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    >
      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-accent">
        <Skeleton className="h-full w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  )
}

// Order/Item Skeleton for lists
function OrderSkeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("flex items-center gap-4 p-4", className)}
      {...props}
    >
      <div className="aspect-square w-16 overflow-hidden rounded-md bg-accent">
        <Skeleton className="h-full w-full" />
      </div>
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-6 w-16 rounded-md" />
    </div>
  )
}

export { Skeleton, ProductCardSkeleton, HeroSkeleton, CategorySkeleton, OrderSkeleton }
