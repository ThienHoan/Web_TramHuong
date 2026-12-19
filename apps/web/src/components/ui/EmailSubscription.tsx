"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Check, Mail, Sparkles, X } from "lucide-react"
import { Link } from "@/i18n/routing"
import { useLocale } from "next-intl"
import { useSeasonalTheme } from "@/hooks/useSeasonalTheme"

interface EmailSubscriptionProps {
  className?: string
}

export function EmailSubscription({ className }: EmailSubscriptionProps) {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email) {
      setMessage("Vui lòng nhập địa chỉ email")
      setStatus("error")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setMessage("Địa chỉ email không hợp lệ")
      setStatus("error")
      return
    }

    setStatus("loading")

    // Simulate API call
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setStatus("success")
      setMessage("Cảm ơn bạn đã đăng ký nhận tin!")
      setEmail("")

      // Store in localStorage
      if (typeof window !== "undefined") {
        const subscriptions = JSON.parse(localStorage.getItem("emailSubscriptions") || "[]")
        subscriptions.push({ email, subscribedAt: new Date().toISOString() })
        localStorage.setItem("emailSubscriptions", JSON.stringify(subscriptions))
      }
    } catch {
      setStatus("error")
      setMessage("Có lỗi xảy ra. Vui lòng thử lại sau.")
    }
  }

  if (status === "success") {
    return (
      <div className={className}>
        <div className="relative overflow-hidden rounded-lg bg-muted p-8 text-center">
          <div className="relative z-10">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
              <Check size={24} />
            </div>
            <h3 className="text-xl font-bold">Đăng ký thành công!</h3>
            <p className="mt-2 text-muted-foreground">Chúng tôi sẽ gửi các tin tức mới nhất đến bạn.</p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setStatus("idle")
                setMessage("")
              }}
            >
              Hủy đăng ký
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="rounded-lg bg-gradient-to-br from-amber-50 to-amber-100/30 p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <Mail size={24} />
        </div>
        <h3 className="text-xl font-bold">Cập nhật hương trầm</h3>
        <p className="mt-2 text-muted-foreground">
          Đăng ký để nhận thông tin về sản phẩm mới, ưu đãi đặc biệt và bí quyết thưởng trầm.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 max-w-md mx-auto">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <Label htmlFor="email" className="sr-only">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
                disabled={status === "loading"}
              />
            </div>
            <Button
              type="submit"
              disabled={status === "loading"}
              className="sm:w-auto w-full"
            >
              {status === "loading" ? "Đang gửi..." : "Đăng ký"}
            </Button>
          </div>

          {message && (
            <p className={`mt-3 text-sm ${status === "error" ? "text-red-600" : "text-green-600"}`}>
              {message}
            </p>
          )}

          <p className="mt-4 text-xs text-muted-foreground">
            Bằng cách đăng ký, bạn đồng ý với Chính sách Quyền riêng tư của chúng tôi.
            Bạn có thể hủy đăng ký bất kỳ lúc nào.
          </p>
        </form>
      </div>
    </div>
  )
}

export function StickyCTABar() {
  const [showBar, setShowBar] = useState(true)
  const theme = useSeasonalTheme()
  const locale = useLocale() === "en" ? "en" : "vi"

  if (!showBar) return null

  const isFestival = theme.name !== "default"

  return (
    <div
      className="relative z-30 border-b border-trad-gold/25 py-2.5 text-trad-bg-light transition-colors"
      style={{ backgroundColor: theme.colors.primary }}
    >
      <div className="container mx-auto px-4 flex items-center justify-between gap-4">
        <div className="flex-1 flex items-center gap-2 text-xs sm:text-sm font-medium">
          <Sparkles size={15} className="shrink-0 text-trad-gold" aria-hidden="true" />
          <p className="leading-snug">
            {isFestival && (
              <span className="mr-2 inline-block rounded-full border border-white/25 px-2 py-0.5 text-[10px] uppercase tracking-wider">
                {theme.label[locale]}
              </span>
            )}
            {theme.bannerText[locale]}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-semibold rounded-full bg-trad-bg-light text-trad-text-main hover:bg-white transition-colors"
          >
            {theme.ctaLabel[locale]}
          </Link>
          <button
            type="button"
            onClick={() => setShowBar(false)}
            className="p-1.5 hover:bg-white/15 rounded-full transition-colors"
            aria-label={locale === "en" ? "Dismiss notice" : "Đóng thông báo"}
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
