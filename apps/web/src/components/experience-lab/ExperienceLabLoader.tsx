"use client";

import dynamic from "next/dynamic";
import type { PreviewMode } from "./types";

// Lazy load 3D Lab to reduce initial bundle size (650KB three.js)
const ExperienceLab = dynamic(() => import("./ExperienceLab"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        <p className="text-muted-foreground">Đang tải trải nghiệm 3D...</p>
      </div>
    </div>
  ),
});

export function ExperienceLabLoader({
  initialMode,
}: {
  initialMode: PreviewMode;
}) {
  return <ExperienceLab initialMode={initialMode} />;
}
