"use client";

import { Notice } from '@/components/ui/notice';
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { PRIVACY_SETTINGS_EVENT } from "@/lib/legal";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import {
  useAnalyticsSnapshot,
  useAnalyticsTracker,
  useLocalDebugPolicy,
} from "./AnalyticsProvider";

const choiceButton =
  "h-12 w-full border-stone-300 bg-white text-base text-stone-800 shadow-none hover:bg-stone-100 hover:text-stone-900 dark:bg-white dark:border-stone-300 dark:hover:bg-stone-100 lg:h-11 lg:w-32";

export function AnalyticsConsent() {
  const snapshot = useAnalyticsSnapshot();
  const tracker = useAnalyticsTracker();
  const localDebug = useLocalDebugPolicy();
  const vi = useLocale() === "vi";
  const [editing, setEditing] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  // Closing without choosing hides the banner for this visit only.
  // Nothing is tracked while consent is still unknown.
  const [dismissed, setDismissed] = useState(false);
  const available = snapshot.mode === "mock" || snapshot.mode === "live";
  // The footer link (LegalLinks) reopens this banner; it is only shown while
  // <html data-privacy-settings="available"> is set, i.e. when analytics can run.
  useEffect(() => {
    if (!available) return;
    const root = document.documentElement;
    root.dataset.privacySettings = "available";
    const open = () => {
      setSaveFailed(false);
      setEditing(true);
    };
    window.addEventListener(PRIVACY_SETTINGS_EVENT, open);
    return () => {
      delete root.dataset.privacySettings;
      window.removeEventListener(PRIVACY_SETTINGS_EVENT, open);
    };
  }, [available]);
  if (!available) return null;
  const color = vi
    ? "border-trad-border-warm bg-trad-bg-light text-trad-text-main"
    : "border-stone-200 bg-white text-stone-800";
  const choose = (choice: "granted" | "denied") => {
    const saved = tracker?.setConsent(choice) ?? false;
    setSaveFailed(!saved);
    setEditing(!saved);
    if (saved) {
      setShowDetails(false);
      setDismissed(false);
    }
  };
  const close = () => {
    setDismissed(true);
    setEditing(false);
    setSaveFailed(false);
    setShowDetails(false);
  };

  // After a choice (or after closing): render nothing. Customers reopen the
  // banner from "Privacy settings" in the footer policy links.
  if (!editing && !saveFailed && (snapshot.consent !== "unknown" || dismissed))
    return null;

  const live = snapshot.mode === "live";
  const title = vi
    ? "Chúng tôi tôn trọng quyền riêng tư của bạn"
    : "We respect your privacy";
  // Customers always see the same wording; test environments only add a small note.
  const summary = vi
    ? "Trầm Hương Thiên Phúc sử dụng cookie phân tích để hiểu cách website được sử dụng, từ đó nâng cao chất lượng sản phẩm và trải nghiệm mua sắm. Chúng tôi chỉ xem số liệu thống kê tổng hợp, không dùng để nhận diện cá nhân bạn. Việc từ chối không ảnh hưởng đến việc mua hàng."
    : "Thien Phuc Agarwood uses analytics cookies to understand how our website is used and to improve our products and shopping experience. We only review aggregated statistics and never use them to identify you personally. Declining will not affect your purchases.";
  const testNote = live
    ? null
    : localDebug?.funnelEnabled
      ? vi
        ? "Chế độ thử nghiệm — chỉ khi ADMIN bật phiên thử, dữ liệu mới được gửi tới GA4 test."
        : "Test mode — data is sent to the GA4 test stream only during an ADMIN test session."
      : localDebug
        ? vi
          ? "Chế độ thử nghiệm — chỉ gửi sự kiện thử thủ công tới GA4 test."
          : "Test mode — only manual test events are sent to the GA4 test stream."
        : vi
          ? "Chế độ thử nghiệm — chưa gửi dữ liệu đến Google."
          : "Test mode — nothing is sent to Google.";
  const details = vi
    ? [
        "Mục đích: biết trang và sản phẩm nào được quan tâm để cải thiện nội dung, sản phẩm và dịch vụ.",
        "Chúng tôi không thu thập họ tên, số điện thoại, địa chỉ, mã đơn hàng hay thông tin thanh toán qua cookie phân tích.",
        "Dữ liệu được xử lý bởi Google Analytics và không được sử dụng cho quảng cáo.",
        "Bạn có thể thay đổi lựa chọn bất cứ lúc nào tại “Cài đặt quyền riêng tư” ở cuối trang.",
      ]
    : [
        "Purpose: to learn which pages and products interest our customers so we can improve our content, products and service.",
        "We do not collect your name, phone number, address, order number or payment details through analytics cookies.",
        "Data is processed by Google Analytics and is never used for advertising.",
        "You can change your choice at any time via “Privacy settings” at the bottom of the page.",
      ];

  return (
    // Mobile/tablet: fixed to the bottom (thumb reach). Desktop (lg+): fixed to the top.
    <div className="fixed inset-x-0 bottom-0 z-[70] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4 lg:bottom-auto lg:top-0 lg:pb-0 lg:pt-4">
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby="analytics-consent-heading"
        aria-describedby="analytics-consent-summary"
        className={`relative mx-auto max-h-[80vh] max-w-5xl overflow-y-auto overscroll-contain rounded-2xl border p-4 pr-12 shadow-lg sm:p-5 sm:pr-14 lg:max-h-none lg:overflow-visible lg:py-4 lg:pl-6 lg:pr-16 ${color}`}
      >
        <button
          type="button"
          onClick={close}
          aria-label={vi ? "Đóng thông báo" : "Close notice"}
          title={vi ? "Đóng" : "Close"}
          className="absolute right-1 top-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-current opacity-70 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 sm:right-2 sm:top-2"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
          <div className="min-w-0 flex-1 space-y-2">
            <h2
              id="analytics-consent-heading"
              className="text-base font-semibold sm:text-lg"
            >
              {title}
            </h2>
            <p
              id="analytics-consent-summary"
              className="text-sm leading-relaxed sm:text-[15px]"
            >
              {summary}
            </p>
            {testNote && (
              <p className="inline-flex rounded-md border border-dashed border-amber-400 bg-amber-50 px-2 py-1 text-xs text-amber-900">
                {testNote}
              </p>
            )}

            <button
              type="button"
              aria-expanded={showDetails}
              aria-controls="analytics-consent-details"
              onClick={() => setShowDetails((v) => !v)}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium underline underline-offset-4"
            >
              {showDetails
                ? vi ? "Thu gọn" : "Show less"
                : vi ? "Tìm hiểu thêm" : "Learn more"}
              <span aria-hidden="true">{showDetails ? "▴" : "▾"}</span>
            </button>

            {showDetails && (
              <div id="analytics-consent-details" className="space-y-2 text-sm leading-relaxed">
                <ul className="list-disc space-y-1 pl-5">
                  {details.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <Link
                  href="/policies/privacy"
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {vi ? "Xem chính sách quyền riêng tư" : "View our privacy policy"}
                </Link>
              </div>
            )}

            {snapshot.privacySignal && (
              <p role="status" className="text-sm">
                {vi
                  ? "Trình duyệt của bạn đang bật tùy chọn “Không theo dõi”, vì vậy cookie phân tích sẽ không được sử dụng."
                  : "Your browser has “Do Not Track” enabled, so analytics cookies will not be used."}
              </p>
            )}
            {saveFailed && (
              <Notice tone="error">
                {vi
                  ? "Chưa lưu được lựa chọn của bạn. Cookie phân tích sẽ không được sử dụng cho tới khi lưu thành công."
                  : "We couldn’t save your choice. Analytics cookies will not be used until it is saved."}
              </Notice>
            )}
          </div>

          {/* Equal-weight buttons: declining must be as easy as accepting. */}
          <div className="grid shrink-0 grid-cols-2 gap-2 sm:gap-3 lg:flex lg:flex-row">
            <Button
              variant="outline"
              type="button"
              onClick={() => choose("denied")}
              className={choiceButton}
            >
              {vi ? "Từ chối" : "Decline"}
            </Button>
            <Button
              variant="outline"
              type="button"
              disabled={snapshot.privacySignal}
              onClick={() => choose("granted")}
              className={choiceButton}
            >
              {vi ? "Chấp nhận" : "Accept"}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
