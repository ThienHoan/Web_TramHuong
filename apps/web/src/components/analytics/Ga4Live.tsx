"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import type { AnalyticsTracker } from "@/lib/ga4/tracker";
import {
  pageFields,
  startGtag,
  stopGtag,
  type GtagWindow,
} from "@/lib/ga4/live";

// Loads gtag.js only in live mode, after consent, without a privacy signal.
// Purchase is never forwarded: the tracker rejects it before subscribers run.
export function Ga4Live({
  tracker,
  measurementId,
}: {
  tracker: AnalyticsTracker;
  measurementId: string | null;
}) {
  const snapshot = useSyncExternalStore(
    tracker.subscribe,
    tracker.getSnapshot,
    tracker.getServerSnapshot,
  );
  const pathname = usePathname();
  const active =
    !!measurementId &&
    snapshot.mode === "live" &&
    snapshot.consent === "granted" &&
    !snapshot.privacySignal;

  useEffect(() => {
    if (!measurementId) return;
    const win = window as unknown as GtagWindow;
    if (active)
      startGtag(win, document, measurementId, pageFields(window.location, document.referrer));
    else if (win.gtag) stopGtag(win, document, measurementId);
  }, [active, measurementId]);

  useEffect(() => {
    if (!active || !measurementId) return;
    return tracker.subscribeEvents((event) => {
      if (!tracker.isCollecting()) return;
      (window as unknown as GtagWindow).gtag?.("event", event.name, {
        ...event.parameters,
        send_to: measurementId,
      });
    });
  }, [active, tracker, measurementId]);

  useEffect(() => {
    if (!active || !measurementId) return;
    const gtag = (window as unknown as GtagWindow).gtag;
    const page = pageFields(window.location, document.referrer);
    gtag?.("set", page);
    gtag?.("event", "page_view", { ...page, send_to: measurementId });
  }, [active, measurementId, pathname]);

  return null;
}
