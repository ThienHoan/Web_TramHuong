"use client";
import { useShippingPolicy, flatRateFee } from "@/hooks/useShippingAvailability";
import { ContactProtection } from "@/components/contact/ContactProtection";
import { useContactProtection } from "@/hooks/useContactProtection";
import { LegalConsent } from '@/components/legal/LegalConsent';
import { legalAcceptance, SHOP_CONTACT } from '@/lib/legal';
import { useAnalyticsTracker } from '@/components/analytics/AnalyticsProvider';
import { cartAnalyticsItems } from '@/lib/ga4/contract';

import { useCart } from "@/components/providers/CartProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { createOrder, setAccessToken } from "@/lib/api-client";
import { Link, useRouter } from "@/i18n/routing";
import { useState, useEffect } from "react";
import { ShopFooter, ShopHeader } from '@/components/layout/ShopChrome';
import { ProcessingOrderOverlay } from "@/components/ui/ProcessingOrderOverlay";
import {
  CheckoutCard,
  CheckoutLayout,
  CheckoutNotice,
  CheckoutPrimaryButton,
  CheckoutSummary,
  PaymentOptions,
  revealCheckoutField,
} from "@/components/checkout/CheckoutUI";
import { friendlyOrderError } from "@/lib/order-errors";

import ShippingQuotePanel, {
  type ShippingSelection,
} from "@/components/checkout/ShippingQuotePanel";

export default function PaymentSelectPage() {
  const { data: shippingPolicy, error: policyError, mutate: retryPolicy } = useShippingPolicy();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [shippingSelection, setShippingSelection] = useState<ShippingSelection>(
    { enabled: false, ready: false, quote: null },
  );
  const { items, total, clearCart } = useCart();
  const analytics = useAnalyticsTracker();
  const { session } = useAuth();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  interface ShippingInfo {
    name: string;
    phone: string;
    email?: string;
    city?: string;
    address?: string;
    full_address?: string;
    province?: string;
    shippingProvinceId?: string;
    shippingWardCode?: string;
  }
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<
    "cod" | "sepay" | "showroom"
  >("cod");
  const [error, setError] = useState<string | null>(null);
  const protection = useContactProtection("checkout");
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [voucherDiscount, setVoucherDiscount] = useState(0);

  const fallbackFee = flatRateFee(shippingPolicy, total);
  // Showroom pickup = free shipping
  const shippingFee =
    paymentMethod === "showroom"
      ? 0
      : (shippingSelection.quote?.customerFee ?? (fallbackFee ?? 0));
  const finalTotal =
    paymentMethod !== "showroom" && shippingSelection.quote
      ? shippingSelection.quote.total
      : Math.max(0, total - voucherDiscount) + shippingFee;

  // Load shipping info from localStorage
  useEffect(() => {
    // Prevent redirect if we are in the middle of processing an order
    // When handlePlaceOrder runs, it sets loading=true, then clears cart.
    // Clearing cart updates 'total', which triggers this effect.
    // If we don't check loading, it sees empty localStorage (removed in handlePlaceOrder) and breaks.
    if (loading) return;

    const storedInfo = localStorage.getItem("checkout_shipping_info");
    const storedVoucher = localStorage.getItem("checkout_voucher_code");

    if (storedInfo) {
      try {
        const parsed: unknown = JSON.parse(storedInfo);
        if (
          !parsed ||
          typeof parsed !== "object" ||
          !("name" in parsed) ||
          !("phone" in parsed)
        )
          throw new Error("Invalid recipient");
        setShippingInfo(parsed as ShippingInfo);
      } catch {
        localStorage.removeItem("checkout_shipping_info");
        router.push("/checkout");
      }
    } else {
      router.push("/checkout");
    }

    if (storedVoucher) {
      setVoucherCode(storedVoucher);
      // Verify voucher again to get discount amount
      // Use centralized API client
      import("@/lib/api-client").then(({ validateVoucher }) => {
        validateVoucher(storedVoucher, total)
          .then((data) => {
            if (data.discountAmount) {
              setVoucherDiscount(data.discountAmount);
            }
          })
          .catch((e) => {
            console.error("Voucher validation failed on payment page:", e);
            // If invalid, set discount to 0.
            setVoucherDiscount(0);
          });
      });
    }
  }, [router, total, loading]);

  const handlePlaceOrder = async () => {
    if (!termsAccepted || loading || !shippingPolicy) return;
    setError(null);
    if (!shippingInfo) {
      router.push("/checkout");
      return;
    }

    if (
      paymentMethod !== "showroom" &&
      shippingSelection.enabled &&
      (!shippingSelection.quote ||
        Date.parse(shippingSelection.quote.expiresAt) <= Date.now())
    ) {
      setError("Vui lòng tính lại phí vận chuyển trước khi đặt hàng.");
      return;
    }
    analytics?.track('add_payment_info', { payment_type: paymentMethod, items: cartAnalyticsItems(items) });
    setLoading(true);
    try {
      if (session?.access_token) {
        setAccessToken(session.access_token);
      }

      const orderItems = items.map((i) => ({
        productId: i.id,
        quantity: i.quantity,
        variantId: i.variantId || undefined,
        variantName: i.variantName || undefined,
      }));

      // Use showroom address if selected
      const finalShippingInfo =
        paymentMethod === "showroom"
          ? {
              ...shippingInfo,
              full_address:
                SHOP_CONTACT.address,
              city: "Thành phố Huế",
              // Actually, backend needs shipping info. It's better to keep user contact info but set address to showroom.
              // However, shipping_info usually implies WHERE to ship.
              // Let's explicitly set the address to the showroom address so it's clear in the order record.
            }
          : shippingInfo;

      const fullShippingInfo: {
        name: string;
        phone: string;
        city: string;
        address: string;
        email?: string;
        full_address: string;
      } = {
        name: shippingInfo.name,
        phone: shippingInfo.phone,
        city:
          shippingSelection.quote?.provinceName ||
          finalShippingInfo?.city ||
          "",
        address:
          finalShippingInfo?.full_address || finalShippingInfo?.address || "", // Handle both structures if needed
        email: shippingInfo.email?.trim() || undefined,
        full_address: finalShippingInfo?.full_address || finalShippingInfo?.address || "",
      };

      // If showroom, we might want to override the full address construction logic from previous step
      if (paymentMethod === "showroom") {
        fullShippingInfo.address =
          SHOP_CONTACT.address;
        fullShippingInfo.city = "Thành phố Huế";
      } else {
        // Ensure we use the full address constructed in previous step, with proper fallback
        fullShippingInfo.address =
          shippingInfo.full_address || shippingInfo.address || "";
      }

      const order = await createOrder({
        legalAcceptance: legalAcceptance(),
        shippingQuoteReference:
          paymentMethod === "showroom"
            ? undefined
            : shippingSelection.quote?.reference,
        items: orderItems,
        shipping_info: fullShippingInfo,
        paymentMethod,
        voucherCode: voucherCode || undefined,
        ...(protection.token ? { turnstileToken: protection.token } : {}),
      }, session?.user.id || null);

      clearCart();

      // Only remove local storage info if strictly one-time, but user might want to re-order?
      // Better to clear it to avoid stale data on next visit
      localStorage.removeItem("checkout_shipping_info");
      localStorage.removeItem("is_guest_checkout");
      localStorage.removeItem("checkout_voucher_code");

      if (paymentMethod === "cod" || paymentMethod === "showroom") {
        router.push(`/checkout/success?id=${order.id}`);
      } else {
        router.push(`/checkout/payment?id=${order.id}`);
      }
    } catch (e: unknown) {
      console.error(e);
      const errorMessage = friendlyOrderError(e, "vi");
      setError(errorMessage);
      protection.resetToken();
      setLoading(false); // Only stop loading on error
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const needsQuote =
    paymentMethod !== "showroom" &&
    shippingSelection.enabled &&
    !shippingSelection.quote;
  const quotePending =
    !shippingPolicy || (paymentMethod !== "showroom" && (!shippingSelection.ready || needsQuote));
  // First thing still missing before the order can be placed.
  const blocker: { message: string; target?: string } | null = quotePending
    ? { message: shippingPolicy ? "Vui lòng hoàn tất phần phí giao hàng trước khi đặt hàng." : "Đang tải phí giao hàng…" }
    : !termsAccepted
      ? { message: "Vui lòng tích ô đồng ý điều kiện giao dịch để đặt hàng.", target: "legal-order-box" }
      : !protection.canSubmit
        ? { message: "Đang xác minh bảo mật, vui lòng đợi vài giây." }
        : null;
  const onOrderClick = () => {
    if (!blocker) return void handlePlaceOrder();
    if (blocker.target) revealCheckoutField(blocker.target);
  };
  return (
    <div className="atelier-page">
      <ProcessingOrderOverlay isVisible={loading} />
      <ShopHeader />
      <CheckoutLayout
        stage={2}
        summary={
          <CheckoutSummary
            items={items}
            subtotal={shippingSelection.quote?.subtotal ?? total}
            discount={
              shippingSelection.quote?.voucherDiscount ?? voucherDiscount
            }
            shipping={quotePending || (paymentMethod !== "showroom" && !shippingSelection.quote && fallbackFee === null) ? null : shippingFee}
            total={
              quotePending ? Math.max(0, total - voucherDiscount) : finalTotal
            }
            estimated={quotePending}
            blocker={loading ? undefined : blocker?.message}
            hint={
              quotePending
                ? "Phí giao hàng cần được tính xong trước khi đặt hàng."
                : paymentMethod === "sepay"
                  ? "Mã QR thanh toán sẽ xuất hiện sau khi bạn đặt hàng."
                  : "Kiểm tra thông tin bên dưới trước khi xác nhận."
            }
            action={
              <CheckoutPrimaryButton
                type="button"
                onClick={onOrderClick}
                disabled={loading || !items.length || !shippingInfo}
                blocked={!!blocker}
              >
                {loading
                  ? "Đang đặt hàng…"
                  : paymentMethod === "sepay"
                    ? "Đặt hàng & xem mã QR"
                    : paymentMethod === "showroom"
                      ? "Đặt hàng nhận tại cửa hàng"
                      : "Đặt hàng · thanh toán khi nhận"}
              </CheckoutPrimaryButton>
            }
          >
            <LegalConsent purpose="order" checked={termsAccepted} onChange={setTermsAccepted} disabled={loading} />
            <ContactProtection protection={protection} locale="vi" disabled={loading} quiet />
            {voucherCode && voucherDiscount > 0 && (
              <p className="checkout-form-note">
                Mã ưu đãi đã áp dụng: <strong>{voucherCode}</strong>
              </p>
            )}
          </CheckoutSummary>
        }
      >
        {policyError && <CheckoutNotice>Chưa tải được phí giao hàng. <button type="button" className="underline min-h-11" onClick={() => void retryPolicy()}>Thử lại</button></CheckoutNotice>}
        {error && <CheckoutNotice>{error}</CheckoutNotice>}
        <CheckoutCard
          title="Người nhận"
          description="Thông tin bạn đã nhập ở bước trước."
        >
          <div className="checkout-recipient">
            <div>
              <strong>{shippingInfo?.name || "Đang tải thông tin…"}</strong>
              <p>
                {shippingInfo?.phone}
                {shippingInfo?.email && <><br />{shippingInfo.email}</>}
                <br />
                {shippingInfo?.full_address || shippingInfo?.address}
              </p>
            </div>
            <Link href="/checkout" className="checkout-edit-link">
              Chỉnh sửa
            </Link>
          </div>
        </CheckoutCard>
        <CheckoutCard
          number="02"
          title="Cách nhận hàng & thanh toán"
          description="Phí giao hàng tự cập nhật theo lựa chọn của bạn."
        >
          <PaymentOptions
            value={paymentMethod}
            onChange={setPaymentMethod}
            allowPickup
            disabled={loading}
          />
        </CheckoutCard>
        {paymentMethod === "showroom" ? (
          <CheckoutCard number="03" title="Nhận tại cửa hàng">
            <p className="checkout-form-note">
              Không tính phí giao hàng. Cửa hàng sẽ liên hệ xác nhận thông tin
              và lịch nhận đơn.
            </p>
          </CheckoutCard>
        ) : (
          <CheckoutCard
            number="03"
            title={
              shippingSelection.enabled
                ? "Vận chuyển & phí giao hàng"
                : "Giao hàng đến bạn"
            }
            description={
              shippingSelection.enabled
                ? "Phí được tính theo địa chỉ bạn đã nhập."
                : "Phí giao hàng hiển thị trong tổng đơn bên cạnh."
            }
          >
            {shippingInfo && (
              <ShippingQuotePanel
                items={items}
                recipient={{
                  name: shippingInfo.name,
                  phone: shippingInfo.phone,
                  address:
                    shippingInfo.full_address || shippingInfo.address || "",
                }}
                destination={
                  shippingInfo.shippingProvinceId && shippingInfo.shippingWardCode
                    ? {
                        provinceId: shippingInfo.shippingProvinceId,
                        provinceName: shippingInfo.province || shippingInfo.city || "",
                        wardCode: shippingInfo.shippingWardCode,
                      }
                    : null
                }
                paymentMethod={paymentMethod}
                voucherCode={voucherCode || undefined}
                onChange={setShippingSelection}
              />
            )}
          </CheckoutCard>
        )}
      </CheckoutLayout>
      <ShopFooter />
    </div>
  );
}
