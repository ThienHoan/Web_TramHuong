"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "@/i18n/routing";
import AccountNavigation from "@/components/layout/AccountNavigation";
import { ShopFooter, ShopHeader } from "@/components/layout/ShopChrome";
import ProfileEditor, {
  ProfileHeading,
} from "@/components/account/ProfileEditor";
import { ProfileSkeleton } from "@/components/account/ProfileSkeleton";
import { Button } from "@/components/ui/button";
import { useBilingual } from "@/hooks/useBilingual";
import { authService } from "@/services/auth-service";
import type { UserProfile } from "@/types/user";
import "@/components/account/profile.css";

export default function ProfilePage() {
  const { t } = useBilingual();
  const { session, refreshProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const userId = session?.user.id;
  const activeOwner = useRef<string | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<{
    owner?: string;
    attempt: number;
    profile?: UserProfile;
    error?: boolean;
  }>({ attempt: -1 });

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      router.replace("/login");
      return;
    }
    activeOwner.current = userId;
    const abort = new AbortController();
    authService
      .getProfile(abort.signal)
      .then((profile) => {
        if (!profile?.id || profile.id !== userId)
          throw new Error("Profile unavailable");
        if (!abort.signal.aborted)
          setLoaded({ owner: userId, attempt, profile });
      })
      .catch(() => {
        if (!abort.signal.aborted)
          setLoaded({ owner: userId, attempt, error: true });
      });
    return () => {
      activeOwner.current = undefined;
      abort.abort();
    };
  }, [authLoading, userId, attempt, router]);

  const ready =
    !authLoading &&
    userId &&
    loaded.owner === userId &&
    loaded.attempt === attempt;
  const syncHeader = () => {
    if (activeOwner.current === userId)
      void refreshProfile().catch(() => undefined);
  };
  return (
    <div className="atelier-page profile-page">
      <ShopHeader />
      <AccountNavigation />
      <main className="profile-main" id="main-content">
        <ProfileHeading />
        {!ready ? (
          <ProfileSkeleton />
        ) : loaded.error || !loaded.profile ? (
          <section className="profile-load-error" role="alert">
            <h2>{t("Chưa tải được hồ sơ", "Could not load your profile")}</h2>
            <p>
              {t(
                "Hãy kiểm tra kết nối và thử lại để xem thông tin đã lưu.",
                "Check your connection and try again to view your saved details.",
              )}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAttempt((value) => value + 1)}
            >
              {t("Thử tải lại", "Try again")}
            </Button>
          </section>
        ) : (
          <ProfileEditor
            key={loaded.profile.id}
            profile={{
              ...loaded.profile,
              email: loaded.profile.email || session?.user.email || "",
            }}
            onSavePersonal={async (details) => {
              await authService.updateProfile(details);
              syncHeader();
            }}
            onSaveAddress={authService.updateProfile}
            onUploadAvatar={async (file) => {
              const result = await authService.uploadAvatar(file);
              syncHeader();
              return result;
            }}
            onRemoveAvatar={async () => {
              const result = await authService.removeAvatar();
              syncHeader();
              return result;
            }}
          />
        )}
      </main>
      <ShopFooter />
    </div>
  );
}
