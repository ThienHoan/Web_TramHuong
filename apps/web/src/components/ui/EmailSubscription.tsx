"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Check, Mail, X } from "lucide-react"
import { Link } from "@/i18n/routing"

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

  if (!showBar) return null

  return (
    <div className="sticky bottom-0 left-0 right-0 z-40 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 shadow-lg">
      <div className="container mx-auto px-4 flex items-center justify-between gap-4">
        <div className="flex-1">
          <p className="font-medium">
            <span className="mr-2">🔥</span>
            Khuyến mãi mùa xuân - Giảm 15% cho đơn hàng đầu tiên
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-white text-amber-700 font-medium rounded-md hover:bg-amber-50 transition-colors"
            style={{ backgroundColor: "#ffffff", color: "#92400e" }}
          >
            Mua ngay
          </Link>
          <button
            onClick={() => setShowBar(false)}
            className="p-1 hover:bg-amber-800 rounded-md transition-colors"
            aria-label="Đóng thông báo"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
