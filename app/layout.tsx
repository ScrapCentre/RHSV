import type React from "react"
import type { Metadata } from "next"
import { Inter, Bebas_Neue, Noto_Sans_Devanagari } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import AuthProvider from "@/components/AuthProvider"
import AdminAwareLayout from "@/components/AdminAwareLayout"
import GoogleAnalytics from "@/components/GoogleAnalytics"
import GoogleTag from "@/components/GoogleTag"


const inter = Inter({
  subsets: ["latin"],
  variable: "--font-latin"
})
const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
})
const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas"
})

export const metadata: Metadata = {
  title: "ScrapCentre - Vehicle Scrapping Services",
  description:
    "Official authorized vehicle scrapping center in India. We specialize in environmentally friendly disposal of end-of-life vehicles (ELVs) in compliance with current regulations.",
  keywords:
    "scrap center, vehicle scrapping, car scrap, authorized scrapper, rto scrap, scrap car india",
  authors: [{ name: "ScrapCentre" }],
  creator: "ScrapCentre",
  publisher: "ScrapCentre",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://www.scrapcentre.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ScrapCentre - Vehicle Scrapping Services",
    description:
      "Official authorized vehicle scrapping center in India. Get best price for your old car, bike or vehicle.",
    url: "https://www.scrapcentre.com",
    siteName: "ScrapCentre",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "ScrapCentre Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScrapCentre - Vehicle Scrapping Services",
    description:
      "Official authorized vehicle scrapping center in India. Get best price for your old car, bike or vehicle.",
    images: ["/logo.png"],
    creator: "@scrapcenter_in",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
}

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["AutomotiveBusiness", "LocalBusiness"],
  "@id": "https://www.scrapcentre.com/#organization",
  "name": "ScrapCentre",
  "alternateName": "ScrapCenter India",
  "url": "https://www.scrapcentre.com/",
  "slogan": "India's Largest Capacity RVSF",
  "logo": {
    "@type": "ImageObject",
    "@id": "https://www.scrapcentre.com/#logo",
    "url": "https://www.scrapcentre.com/logo.png",
    "caption": "ScrapCentre",
  },
  "image": { "@id": "https://www.scrapcentre.com/#logo" },
  "telephone": "+91-9839447733",
  "email": "contact@scrapcentre.com",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "26-A & B, Block-E, Panki, Kalpi Road",
    "addressLocality": "Kanpur",
    "addressRegion": "Uttar Pradesh",
    "postalCode": "208020",
    "addressCountry": "IN",
  },
  "areaServed": { "@type": "Country", "name": "India" },
  "sameAs": [
    "https://www.facebook.com/ScrapCentreOfficial",
    "https://www.linkedin.com/company/scrapcentre/",
    "https://www.instagram.com/scrapcentre_official/",
  ],
  "knowsAbout": [
    "Registered Vehicle Scrapping Facility (RVSF)",
    "End-of-life vehicle (ELV) scrapping",
    "Certificate of Deposit (COD) issuance",
    "RTO vehicle deregistration",
    "Eco-friendly vehicle recycling",
  ],
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.scrapcentre.com/#website",
  "url": "https://www.scrapcentre.com/",
  "name": "ScrapCentre",
  "publisher": { "@id": "https://www.scrapcentre.com/#organization" },
  "inLanguage": ["en-IN", "hi-IN"],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // lang defaults to "en". On Hindi pages, next-intl's middleware sets
    // the locale in the request context, and [locale]/layout.tsx calls
    // setRequestLocale(locale). The html lang attribute is supplemented
    // by the metadata system and suppressHydrationWarning handles
    // any client-side locale mismatch gracefully.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){try{var p=(w.location&&w.location.pathname)||'';if(p.startsWith('/admin')||p.startsWith('/executive')||p.startsWith('/rvsf')||p.startsWith('/cc')||p.startsWith('/personal')||p.startsWith('/scrapcentre')||p.startsWith('/partner')||p.startsWith('/ekyc')||p.startsWith('/login')||p.startsWith('/register')||p.startsWith('/recreate-password'))return;}catch(e){}w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PM636VLF');`,
          }}
        />
        {/* End Google Tag Manager */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#000000" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className={`${inter.className} ${inter.variable} ${notoSansDevanagari.variable} ${bebasNeue.variable} font-sans antialiased`}>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PM636VLF"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <GoogleAnalytics />
        <GoogleTag />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <AuthProvider>
            <AdminAwareLayout>
              {children}
            </AdminAwareLayout>
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

