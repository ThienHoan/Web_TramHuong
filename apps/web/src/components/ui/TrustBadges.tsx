import { Truck, ShieldCheck, Package, Headset, HandCoins, Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface TrustBadgeProps {
  className?: string
}

// Free Shipping Badge
function FreeShippingBadge({ className }: TrustBadgeProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-trad-border-warm bg-trad-bg-light text-trad-primary">
        <Truck className="h-4 w-4" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-trad-text-main">Miễn phí vận chuyển</span>
        <span className="text-[11px] text-trad-text-muted">Cho đơn hàng từ 500.000đ</span>
      </div>
    </div>
  )
}

// Cash on Delivery Badge
function CashOnDeliveryBadge({ className }: TrustBadgeProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-trad-border-warm bg-trad-bg-light text-trad-primary">
        <HandCoins className="h-4 w-4" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-trad-text-main">Thanh toán COD</span>
        <span className="text-[11px] text-trad-text-muted">Trả tiền khi nhận hàng</span>
      </div>
    </div>
  )
}

// Return Policy Badge
function ReturnPolicyBadge({ className }: TrustBadgeProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-trad-border-warm bg-trad-bg-light text-trad-primary">
        <Package className="h-4 w-4" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-trad-text-main">Hoàn trả 7 ngày</span>
        <span className="text-[11px] text-trad-text-muted">Hoàn tiền nếu không hài lòng</span>
      </div>
    </div>
  )
}

// Authentic Product Badge
function AuthenticProductBadge({ className }: TrustBadgeProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-trad-border-warm bg-trad-bg-light text-trad-primary">
        <ShieldCheck className="h-4 w-4" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-trad-text-main">Chính hãng 100%</span>
        <span className="text-[11px] text-trad-text-muted">Cam kết bồi thường nếu giả</span>
      </div>
    </div>
  )
}

// 24/7 Support Badge
function SupportBadge({ className }: TrustBadgeProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-trad-border-warm bg-trad-bg-light text-trad-primary">
        <Headset className="h-4 w-4" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-trad-text-main">Hỗ trợ 24/7</span>
        <span className="text-[11px] text-trad-text-muted">Luôn sẵn sàng giúp bạn</span>
      </div>
    </div>
  )
}

// Social Proof - Customer Rating
function CustomerRatingBadge({ className }: TrustBadgeProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-trad-border-warm bg-trad-bg-light text-trad-gold">
        <Star className="h-4 w-4" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-trad-text-main">4.9/5 sao</span>
        <span className="text-[11px] text-trad-text-muted">Dựa trên 1000+ đánh giá</span>
      </div>
    </div>
  )
}

// Main TrustBadges Component
interface TrustBadgesProps {
  className?: string
  showAll?: boolean
}

function TrustBadges({ className, showAll = false }: TrustBadgesProps) {
  const badges = [
    { id: "shipping", component: <FreeShippingBadge /> },
    { id: "cod", component: <CashOnDeliveryBadge /> },
    { id: "returns", component: <ReturnPolicyBadge /> },
    { id: "authentic", component: <AuthenticProductBadge /> },
    { id: "support", component: <SupportBadge /> },
    { id: "rating", component: <CustomerRatingBadge /> },
  ]

  const visibleBadges = showAll ? badges : badges.slice(0, 4)

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-6",
        showAll ? "md:grid-cols-3 lg:grid-cols-6" : "lg:grid-cols-4",
        className,
      )}
    >
      {visibleBadges.map((badge) => (
        <div key={badge.id} className="flex items-center justify-start md:justify-center py-1">
          {badge.component}
        </div>
      ))}
    </div>
  )
}

export {
  FreeShippingBadge,
  CashOnDeliveryBadge,
  ReturnPolicyBadge,
  AuthenticProductBadge,
  SupportBadge,
  CustomerRatingBadge,
  TrustBadges,
}
