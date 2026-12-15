"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLocale } from "next-intl";
import { SHOP_CONTACT } from "@/lib/legal";

// Seller identity shown in both storefront footers (Điều 11 Luật TMĐT 122/2025).
// Colors come from the surrounding footer via currentColor.
// On phones the block collapses to one tappable row; the content stays in the
// HTML so search engines and screen readers can still read it.
export function SellerInfo() {
  const en = useLocale() === "en";
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const title = en ? "Seller information" : "Thông tin người bán";
  const rows: { label: string; value: string; mono?: boolean }[] = [
    {
      label: en ? "Seller" : "Người bán",
      value: en ? SHOP_CONTACT.legalNameEn : SHOP_CONTACT.legalName,
    },
    { label: en ? "Owner" : "Chủ hộ", value: SHOP_CONTACT.owner },
    {
      label: en ? "Tax ID / Business code" : "Mã số thuế / Mã số HKD",
      value: SHOP_CONTACT.taxId,
      mono: true,
    },
    {
      label: en ? "Registered office" : "Trụ sở đăng ký",
      value: SHOP_CONTACT.registeredAddress,
    },
  ];
  return (
    <section className="seller-info" aria-label={title} data-open={open}>
      <div className="seller-info-label">{title}</div>
      <button
        type="button"
        className="seller-info-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="seller-info-toggle-text">
          <span>{title}</span>
          <small>
            {en ? "Tax ID" : "MST"} {SHOP_CONTACT.taxId}
          </small>
        </span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div id={panelId} className="seller-info-panel">
        <dl className="seller-info-grid">
          {rows.map((row) => (
            <div key={row.label} className="seller-info-item">
              <dt>{row.label}</dt>
              <dd data-mono={row.mono ? "true" : undefined}>{row.value}</dd>
            </div>
          ))}
        </dl>
        <div className="seller-info-note">
          {en
            ? `First registered ${SHOP_CONTACT.registeredOn} · ${SHOP_CONTACT.registrationAuthority.en}`
            : `Đăng ký lần đầu ngày ${SHOP_CONTACT.registeredOn} · ${SHOP_CONTACT.registrationAuthority.vi}`}
        </div>
      </div>
    </section>
  );
}
