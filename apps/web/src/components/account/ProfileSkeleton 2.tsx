"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useBilingual } from "@/hooks/useBilingual";

export function ProfileSkeleton() {
  const { t } = useBilingual();
  return (
    <div
      className="profile-skeleton"
      role="status"
      aria-label={t("Đang tải hồ sơ", "Loading profile")}
      aria-busy="true"
    >
      <span className="sr-only">
        {t("Đang tải hồ sơ…", "Loading your profile…")}
      </span>
      <div className="profile-summary" aria-hidden="true">
        <Skeleton className="profile-avatar" />
        <div className="profile-summary-copy">
          <Skeleton className="h-5 w-40 mb-4" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <div className="profile-grid" aria-hidden="true">
        {[0, 1].map((item) => (
          <div className="profile-panel profile-skeleton-panel" key={item}>
            <Skeleton className="h-5 w-40 mb-8" />
            {[0, 1, 2].map((field) => (
              <Skeleton className="h-10 w-full mb-5" key={field} />
            ))}
            <Skeleton className="h-10 w-32 ml-auto mt-6" />
          </div>
        ))}
      </div>
    </div>
  );
}
