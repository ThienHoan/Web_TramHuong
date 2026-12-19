"use client";

import Script from "next/script";

const DMCA_ID = "7ca6d12f-50a6-4493-904e-3d133b3b1452";

export function DmcaBadge() {
  return (
    <>
      <a
        href={`https://www.dmca.com/Protection/Status.aspx?ID=${DMCA_ID}`}
        title="DMCA.com Protection Status"
        className="dmca-badge inline-flex items-center opacity-90 hover:opacity-100 transition-opacity"
        target="_blank"
        rel="noopener noreferrer"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- DMCA badge requires direct external img */}
        <img
          src={`https://images.dmca.com/Badges/DMCA_logo-grn-btn150w.png?ID=${DMCA_ID}`}
          alt="DMCA.com Protection Status"
          width={121}
          height={24}
          loading="lazy"
        />
      </a>
      <Script
        src="https://images.dmca.com/Badges/DMCABadgeHelper.min.js"
        strategy="lazyOnload"
      />
    </>
  );
}
