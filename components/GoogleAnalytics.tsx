"use client"

import { usePathname } from "next/navigation"
import Script from "next/script"
import { useEffect, useRef } from "react"
import {
    attachGlobalContactLinkTracking,
    isAnalyticsExcludedPath,
} from "@/lib/analytics"

/**
 * Google Analytics 4 tracking component.
 * Excludes tracking on all internal/auth portals and avoids duplicate initial pageviews.
 * Tracks client-side route changes and global WhatsApp / tel: link clicks.
 */
export default function GoogleAnalytics() {
    const pathname = usePathname()
    const prevPathRef = useRef<string | null>(null)

    // Google Analytics Measurement ID
    const GA_MEASUREMENT_ID = "G-CWNMVTX4QR"

    useEffect(() => {
        return attachGlobalContactLinkTracking()
    }, [])

    useEffect(() => {
        if (isAnalyticsExcludedPath(pathname)) {
            return
        }

        // Initial pageview is sent by the inline gtag('config', ...) script on mount.
        if (prevPathRef.current === null) {
            prevPathRef.current = pathname
            return
        }
        if (prevPathRef.current === pathname) {
            return
        }
        prevPathRef.current = pathname

        const contentLanguage = pathname.startsWith("/hi") ? "hi" : "en"

        // @ts-expect-error - gtag is added globally by the Google Analytics script
        if (typeof window.gtag === "function") {
            // @ts-expect-error - gtag is added globally by the Google Analytics script
            window.gtag("config", GA_MEASUREMENT_ID, {
                page_path: pathname,
                content_language: contentLanguage,
            })
        }
    }, [pathname])

    // Return null if on an excluded route to prevent script loading
    if (isAnalyticsExcludedPath(pathname)) return null

    return (
        <>
            {/* Global site tag (gtag.js) - Google Analytics */}
            <Script
                strategy="afterInteractive"
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            />
            <Script
                id="google-analytics"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', '${GA_MEASUREMENT_ID}', {
            page_path: window.location.pathname,
            content_language: window.location.pathname.startsWith('/hi') ? 'hi' : 'en',
          });
        `,
                }}
            />
        </>
    )
}
