"use client"

import { Star, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton, ProductCardSkeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { Product } from "@/types/product"

interface CustomerReview {
  id: string
  name: string
  avatar: string
  rating: number
  comment: string
  date: string
  verified: boolean
}

interface RecentlyViewedProduct extends Product {
  viewedAt: string
}

// Customer Review Component
function CustomerReview({ review }: { review: CustomerReview }) {
  return (
    <Card className="border-none shadow-sm">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={cn(
                "h-4 w-4",
                i < review.rating ? "fill-yellow-500 text-yellow-500" : "text-gray-300"
              )}
            />
          ))}
          {review.verified && (
            <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
              Đã xác minh
            </span>
          )}
        </div>
        <p className="mb-4 text-sm text-muted-foreground italic">"{review.comment}"</p>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <span className="text-xs font-bold">{review.name.charAt(0)}</span>
          </div>
          <div>
            <p className="text-sm font-medium">{review.name}</p>
            <p className="text-xs text-muted-foreground">{review.date}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Social Proof Component
interface SocialProofProps {
  className?: string
  reviews?: CustomerReview[]
  loading?: boolean
}

function SocialProof({ className, reviews = [], loading = false }: SocialProofProps) {
  const defaultReviews: CustomerReview[] = [
    {
      id: "1",
      name: "Nguyễn Thị H.",
      avatar: "/avatars/user1.png",
      rating: 5,
      comment: "Sản phẩm chính hãng, mùi hương rất dễ chịu. Giao hàng nhanh và đóng gói cẩn thận!",
      date: "2 ngày trước",
      verified: true,
    },
    {
      id: "2",
      name: "Trần Văn M.",
      avatar: "/avatars/user2.png",
      rating: 5,
      comment: "Rất hài lòng với chất lượng trầm. Sẽ tiếp tục ủng hộ shop.",
      date: "1 tuần trước",
      verified: true,
    },
    {
      id: "3",
      name: "Lê Thị A.",
      avatar: "/avatars/user3.png",
      rating: 4,
      comment: "Hương thơm nhẹ nhàng, thích hợp để thiền định. Packaging đẹp.",
      date: "2 tuần trước",
      verified: true,
    },
  ]

  const displayReviews = loading ? [] : reviews.length > 0 ? reviews : defaultReviews

  if (loading) {
    return (
      <div className={cn("grid gap-4 md:grid-cols-3", className)}>
        {[1, 2, 3].map((i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight">Khách hàng nói gì?</h2>
        <p className="mt-2 text-muted-foreground">
          {displayReviews.length}+ đánh giá tích cực từ cộng đồng
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {displayReviews.map((review) => (
          <CustomerReview key={review.id} review={review} />
        ))}
      </div>

      <div className="flex justify-center">
        <Button variant="outline" size="sm">
          Xem tất cả đánh giá
        </Button>
      </div>
    </div>
  )
}

// Recently Viewed Component
interface RecentlyViewedProps {
  products: RecentlyViewedProduct[]
  onClear: () => void
  loading?: boolean
}

function RecentlyViewed({ products, onClear, loading = false }: RecentlyViewedProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (products.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Đã xem gần đây</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={onClear} className="h-8 text-xs">
          Xóa lịch sử
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => {
          const productName = product.translation?.title || product.title || product.variants?.[0]?.name || 'Sản phẩm'
          const productPrice = product.sale_price ?? product.price
          const priceDisplay = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productPrice)

          return (
            <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <div className="aspect-square overflow-hidden bg-muted">
                <img
                  src={product.images?.[0] || "/placeholder.jpg"}
                  alt={productName}
                  className="h-full w-full object-cover transition-transform hover:scale-105"
                />
              </div>
              <CardContent className="p-4">
                <p className="line-clamp-1 text-sm font-medium">{productName}</p>
                <p className="mt-1 text-sm text-primary font-bold">{priceDisplay}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export { SocialProof, RecentlyViewed }
