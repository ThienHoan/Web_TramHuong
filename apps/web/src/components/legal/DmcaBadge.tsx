"use client";

export function DmcaBadge() {
  return (
    <a
      href="https://www.dmca.com/site-report/tramhuongthienphuchue.com"
      title="DMCA Compliance information for tramhuongthienphuchue.com"
      className="dmca-badge inline-flex items-center opacity-80 hover:opacity-100 transition-opacity"
      target="_blank"
      rel="noopener noreferrer"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- DMCA badge requires direct external img */}
      <img
        src="https://www.dmca.com/img/dmca-compliant-grayscale.png"
        alt="DMCA compliant image"
        width={121}
        height={24}
        loading="lazy"
      />
    </a>
  );
}
