"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import { X, MessageCircle, Phone, Headset } from "lucide-react"
import { SHOP_CONTACT } from "@/lib/legal"
import { toast } from "sonner"

const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Vui lòng nhập họ tên" }),
  phone: z.string().min(10, { message: "Vui lòng nhập số điện thoại hợp lệ" }),
  message: z.string().min(5, { message: "Vui lòng nhập nội dung tin nhắn" }),
})

type ContactFormValues = z.infer<typeof contactFormSchema>

interface MobileQuickAccessProps {
  className?: string
}

function MobileQuickAccess({ className }: MobileQuickAccessProps) {
  const [isContactOpen, setIsContactOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      message: "",
    },
  })

  function onSubmit(data: ContactFormValues) {
    console.log("Form submitted:", data)
    toast.success("Đã ghi nhận thông tin. Thiên Phúc sẽ liên hệ bạn sớm nhất.")
    setIsContactOpen(false)
    form.reset()
  }

  return (
    <>
      {/* Quick Contact Dock — aligned with Thiên Phúc editorial palette above ChatWidget */}
      <div
        className={cn(
          "fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.75rem)] right-4 md:bottom-[5.75rem] md:right-6 z-40 flex flex-col items-end gap-2 font-[family-name:var(--font-display)]",
          className,
        )}
      >
        {isExpanded && (
          <div className="flex flex-col items-end gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <a
              href={SHOP_CONTACT.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-trad-border-warm bg-trad-bg-light/95 px-3.5 py-2 text-xs font-medium text-trad-text-main shadow-md backdrop-blur-md transition-all hover:border-trad-primary hover:text-trad-primary"
            >
              <MessageCircle className="h-3.5 w-3.5 text-trad-primary" />
              <span>Zalo tư vấn</span>
            </a>

            <a
              href={`tel:${SHOP_CONTACT.phone}`}
              className="flex items-center gap-2 rounded-full border border-trad-border-warm bg-trad-bg-light/95 px-3.5 py-2 text-xs font-medium text-trad-text-main shadow-md backdrop-blur-md transition-all hover:border-trad-primary hover:text-trad-primary"
            >
              <Phone className="h-3.5 w-3.5 text-trad-primary" />
              <span>Gọi {SHOP_CONTACT.phone}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setIsExpanded(false)
                setIsContactOpen(true)
              }}
              className="flex items-center gap-2 rounded-full border border-trad-border-warm bg-trad-bg-light/95 px-3.5 py-2 text-xs font-medium text-trad-text-main shadow-md backdrop-blur-md transition-all hover:border-trad-primary hover:text-trad-primary"
            >
              <Headset className="h-3.5 w-3.5 text-trad-primary" />
              <span>Để lại lời nhắn</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Đóng kênh liên hệ nhanh" : "Mở kênh liên hệ nhanh"}
          title={isExpanded ? "Đóng liên hệ nhanh" : "Liên hệ nhanh"}
          className={cn(
            "flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition-all hover:scale-105 active:scale-95",
            isExpanded
              ? "border-trad-primary bg-trad-primary text-white"
              : "border-trad-border-warm bg-trad-bg-light/95 text-trad-primary hover:border-trad-primary hover:bg-trad-primary hover:text-white",
          )}
        >
          {isExpanded ? <X className="h-5 w-5" /> : <Phone className="h-5 w-5" />}
        </button>
      </div>

      {/* Contact Sheet */}
      <Sheet open={isContactOpen} onOpenChange={setIsContactOpen}>
        <SheetContent className="sm:max-w-md bg-trad-bg-light border-trad-border-warm text-trad-text-main">
          <SheetHeader>
            <SheetTitle className="font-serif text-trad-text-main">Liên hệ với Thiên Phúc</SheetTitle>
            <SheetDescription className="text-trad-text-muted">
              Để lại thông tin, chúng tôi sẽ liên hệ lại với bạn trong vòng 15 phút
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="quick-contact-name">Họ tên</Label>
                      <FormControl>
                        <Input id="quick-contact-name" placeholder="Nguyễn Văn A" className="bg-white border-trad-border-warm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="quick-contact-phone">Số điện thoại</Label>
                      <FormControl>
                        <Input id="quick-contact-phone" type="tel" placeholder="09xx xxx xxx" className="bg-white border-trad-border-warm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="quick-contact-message">Tin nhắn</Label>
                      <FormControl>
                        <textarea
                          id="quick-contact-message"
                          placeholder="Bạn cần tư vấn về sản phẩm trầm hương..."
                          className="flex min-h-[100px] w-full rounded-md border border-trad-border-warm bg-white px-3 py-2 text-sm ring-offset-background placeholder:text-trad-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-trad-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1 bg-trad-primary hover:bg-trad-primary-dark text-white">
                    Gửi tin nhắn
                  </Button>
                  <Button type="button" variant="outline" className="border-trad-border-warm" onClick={() => setIsContactOpen(false)}>
                    Hủy
                  </Button>
                </div>
              </form>
            </Form>

            <div className="mt-6 rounded-lg border border-trad-border-warm bg-trad-bg-warm/60 p-4">
              <h4 className="mb-2 text-sm font-medium text-trad-text-main">Hoặc liên hệ trực tiếp:</h4>
              <div className="space-y-1.5 text-sm text-trad-text-muted">
                <p>
                  Hotline:{" "}
                  <a href={`tel:${SHOP_CONTACT.phone}`} className="font-semibold text-trad-primary hover:underline">
                    {SHOP_CONTACT.phone}
                  </a>
                </p>
                <p>
                  Email:{" "}
                  <a href={`mailto:${SHOP_CONTACT.email}`} className="font-semibold text-trad-primary hover:underline">
                    {SHOP_CONTACT.email}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}

export { MobileQuickAccess }
