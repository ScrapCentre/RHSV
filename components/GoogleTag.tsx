"use client"

import { usePathname } from "next/navigation"
import Script from "next/script"
import { useEffect, useRef } from "react"
import { isAnalyticsExcludedPath } from "@/lib/analytics"

/**
 * Google Tag (gtag.js) tracking component.
 * Excludes tracking on all internal/auth portals and avoids duplicate initial pageviews.
 * Tracks route changes automatically.
 */
export default function GoogleTag() {
    const pathname = usePathname()
    const prevPathRef = useRef<string | null>(null)

    // Google Tag Measurement ID
    const GA_MEASUREMENT_ID = "G-5ZE8NH9VJZ"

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

        // @ts-expect-error - gtag is added globally by the Google Tag script
        if (typeof window.gtag === "function") {
            // @ts-expect-error - gtag is added globally by the Google Tag script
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
            {/* Global site tag (gtag.js) - Google Tag */}
            <Script
                strategy="afterInteractive"
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            />
            <Script
                id="google-tag-gtag"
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
