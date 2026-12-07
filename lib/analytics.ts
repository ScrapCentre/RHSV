"use client";

/**
 * Shared Google Analytics (GA4) / Google Tag helper.
 *
 * Security & data hygiene:
 *  - Excludes all internal staff, partner, admin, and auth routes.
 *  - Never fires duplicate gtag + dataLayer events.
 *  - Never forwards PII (phone numbers, names, emails, or RC numbers).
 */

export const ANALYTICS_EXCLUDED_PREFIXES = [
  "/admin",
  "/executive",
  "/rvsf",
  "/cc",
  "/personal",
  "/scrapcentre",
  "/partner",
  "/partner-register",
  "/ekyc",
  "/login",
  "/register",
  "/recreate-password",
] as const;

export function isAnalyticsExcludedPath(pathname?: string | null): boolean {
  if (!pathname) return true;
  return ANALYTICS_EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

type EventParamValue = string | number | boolean | undefined;

export function trackEvent(
  eventName: string,
  params?: Record<string, EventParamValue>
): void {
  if (typeof window === "undefined") return;
  if (isAnalyticsExcludedPath(window.location.pathname)) return;

  try {
    const cleanParams: Record<string, string | number | boolean> = {};
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "") {
          cleanParams[key] = value;
        }
      }
    }

    const win = window as Window & {
      gtag?: (...args: unknown[]) => void;
      dataLayer?: Record<string, unknown>[];
    };

    if (typeof win.gtag === "function") {
      win.gtag("event", eventName, cleanParams);
      return;
    }

    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push({
        event: eventName,
        ...cleanParams,
      });
    }
  } catch {
    // Analytics must never interrupt user flows
  }
}

export function attachGlobalContactLinkTracking(): () => void {
  if (typeof document === "undefined") return () => {};

  const handleDocumentClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
    if (!anchor) return;

    const href = anchor.getAttribute("href") || "";
    const pagePath = window.location.pathname;
    if (isAnalyticsExcludedPath(pagePath)) return;

    const locationTag = anchor.dataset.analyticsLocation || "page_cta";

    if (href.startsWith("tel:")) {
      trackEvent("phone_call_click", {
        page_path: pagePath,
        link_location: locationTag,
      });
      return;
    }

    if (
      href.includes("wa.me/") ||
      href.includes("api.whatsapp.com/") ||
      href.startsWith("whatsapp:")
    ) {
      trackEvent("whatsapp_click", {
        page_path: pagePath,
        link_location: locationTag,
      });
    }
  };

  document.addEventListener("click", handleDocumentClick, { capture: true });
  return () => {
    document.removeEventListener("click", handleDocumentClick, { capture: true });
  };
}
