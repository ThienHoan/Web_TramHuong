"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useSeasonalTheme, type SeasonalTheme } from "@/hooks/useSeasonalTheme";

const CONFETTI_PIECES = [
  { left: "6%", delay: "0ms", duration: "2.6s", size: 18, drift: "-18px" },
  { left: "13%", delay: "140ms", duration: "3.0s", size: 14, drift: "22px" },
  { left: "20%", delay: "60ms", duration: "2.8s", size: 20, drift: "-12px" },
  { left: "27%", delay: "260ms", duration: "3.1s", size: 15, drift: "16px" },
  { left: "34%", delay: "110ms", duration: "2.5s", size: 19, drift: "-24px" },
  { left: "41%", delay: "320ms", duration: "2.9s", size: 14, drift: "20px" },
  { left: "48%", delay: "40ms", duration: "2.7s", size: 21, drift: "-14px" },
  { left: "55%", delay: "210ms", duration: "3.2s", size: 16, drift: "24px" },
  { left: "62%", delay: "90ms", duration: "2.6s", size: 18, drift: "-18px" },
  { left: "69%", delay: "290ms", duration: "3.0s", size: 15, drift: "16px" },
  { left: "76%", delay: "150ms", duration: "2.7s", size: 20, drift: "-22px" },
  { left: "83%", delay: "80ms", duration: "2.9s", size: 16, drift: "18px" },
  { left: "90%", delay: "240ms", duration: "2.6s", size: 19, drift: "-16px" },
  { left: "95%", delay: "180ms", duration: "3.1s", size: 14, drift: "12px" },
];

function CelebrationMotif({ theme, size, alt }: { theme: SeasonalTheme; size: number; alt: boolean }) {
  if (theme === "tet") {
    return alt ? (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="6" y="4" width="12" height="16" rx="2.5" fill="#9f2f23" />
        <circle cx="12" cy="11" r="2.5" fill="#d99b26" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3c1.6 2.2 1.6 4.5 0 6.2-1.6-1.7-1.6-4 0-6.2zm8.5 6.2c-2.6.8-4.7.1-5.8-1.9 2.5-.8 4.6-.1 5.8 1.9zm-3.2 10c-1.7-2.1-1.5-4.4.3-5.9 1.7 2.1 1.5 4.4-.3 5.9zm-10.6 0c-1.8-1.5-2-3.8-.3-5.9 1.8 1.5 2 3.8.3 5.9zm-3.2-10c1.2-2 3.3-2.7 5.8-1.9-1.1 2-3.2 2.7-5.8 1.9z"
          fill="#d99b26"
        />
        <circle cx="12" cy="12" r="2" fill="#9f2f23" />
      </svg>
    );
  }

  if (theme === "christmas") {
    return alt ? (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4L12 2z" fill="#c49e5d" />
      </svg>
    ) : (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" stroke="#284636" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2.2" fill="#9f2f23" />
      </svg>
    );
  }

  if (theme === "mid-autumn") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4L12 2z" fill={alt ? "#7a4a21" : "#c99b49"} />
      </svg>
    );
  }

  if (theme === "valentine") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 20s-7-4.5-7-9.5C5 8 7 6 9.5 6c1.4 0 2.5.8 2.5 1.9C12 6.8 13.1 6 14.5 6 17 6 19 8 19 10.5c0 5-7 9.5-7 9.5z" fill={alt ? "#c49a7c" : "#9e4756"} />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2l2 5.5L20 9.5l-6 2L12 17l-2-5.5-6-2 6-2L12 2z" fill={alt ? "#b99863" : "#34473b"} />
    </svg>
  );
}

export function OrderCelebration() {
  const { name } = useSeasonalTheme();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 3800);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="order-celebration-layer" aria-hidden="true">
      {CONFETTI_PIECES.map((piece, idx) => (
        <span
          key={idx}
          className="order-celebration-piece"
          style={
            {
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              "--celebration-drift": piece.drift,
            } as React.CSSProperties
          }
        >
          <CelebrationMotif theme={name} size={piece.size} alt={idx % 2 === 1} />
        </span>
      ))}
    </div>
  );
}

export function OrderSuccessSeal() {
  return (
    <div className="order-success-seal mx-auto mb-4" aria-hidden="true">
      <span className="order-success-ring" />
      <span className="order-success-core">
        <Check size={24} strokeWidth={2.2} />
      </span>
    </div>
  );
}
