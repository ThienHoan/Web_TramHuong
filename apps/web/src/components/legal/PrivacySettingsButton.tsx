"use client";

import { SlidersHorizontal } from "lucide-react";
import { useLocale } from "next-intl";
import { PRIVACY_SETTINGS_EVENT } from "@/lib/legal";

// Reopens the analytics consent banner from policy pages.
// Hidden by CSS (.privacy-settings-item) unless analytics is available.
export function PrivacySettingsButton() {
  const en = useLocale() === "en";
  return (
    <div className="privacy-settings-item legal-privacy-settings">
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(PRIVACY_SETTINGS_EVENT))}
      >
        <span>
          <strong>{en ? "Privacy settings" : "Cài đặt quyền riêng tư"}</strong>
          <small>
            {en
              ? "Change or withdraw your analytics choice"
              : "Đổi hoặc rút lại lựa chọn cookie phân tích"}
          </small>
        </span>
        <SlidersHorizontal size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
