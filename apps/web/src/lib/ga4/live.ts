// Live GA4 (gtag.js) helpers. Only used when the API policy returns mode "live"
// and the visitor has granted analytics consent.

const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/;
const TEST_MEASUREMENT_ID = "G-XJNSBPN8HN";
const UUID =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

export type Gtag = (...args: unknown[]) => void;
export interface GtagWindow {
  dataLayer?: unknown[];
  gtag?: Gtag;
  [key: string]: unknown;
}

export function isLiveMeasurementId(id: unknown): id is string {
  return (
    typeof id === "string" &&
    MEASUREMENT_ID.test(id) &&
    id !== TEST_MEASUREMENT_ID
  );
}

// Never send query strings, hashes, order IDs or tokens to Google.
export function sanitizedPath(pathname: string): string {
  return pathname
    .replace(UUID, ":id")
    .replace(
      /\/(orders?|tracking|reset-password|verify[^/]*)\/[^/]+/gi,
      "/$1/:id",
    )
    .replace(/\/\d{4,}(?=\/|$)/g, "/:id");
}

export function pageFields(location: Location, referrer: string) {
  const path = sanitizedPath(location.pathname);
  let pageReferrer = "";
  try {
    pageReferrer = referrer ? new URL(referrer).origin : "";
  } catch {
    pageReferrer = "";
  }
  return {
    page_location: location.origin + path,
    page_path: path,
    page_referrer: pageReferrer,
  };
}

export function startGtag(
  win: GtagWindow,
  doc: Document,
  id: string,
  page: ReturnType<typeof pageFields>,
) {
  win[`ga-disable-${id}`] = false;
  if (win.gtag) {
    win.gtag("consent", "update", { analytics_storage: "granted" });
    return;
  }
  win.dataLayer = win.dataLayer ?? [];
  win.gtag = function gtag() {
    // gtag.js requires the original arguments object.
    // eslint-disable-next-line prefer-rest-params
    win.dataLayer?.push(arguments);
  };
  win.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  win.gtag("js", new Date());
  win.gtag("config", id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...page,
  });
  const script = doc.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  script.dataset.ga4Live = "true";
  doc.head.appendChild(script);
}

export function stopGtag(win: GtagWindow, doc: Document, id: string) {
  win[`ga-disable-${id}`] = true;
  win.gtag?.("consent", "update", { analytics_storage: "denied" });
  clearGaCookies(doc, win.location instanceof Location ? win.location.hostname : "");
}

export function clearGaCookies(doc: Document, hostname: string) {
  const names = doc.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0]?.trim() ?? "")
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  const parts = hostname.split(".");
  const domains = [
    "",
    ...parts
      .map((_, index) => "." + parts.slice(index).join("."))
      .filter((domain) => domain.split(".").length > 2),
  ];
  for (const name of names)
    for (const domain of domains)
      doc.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
}
