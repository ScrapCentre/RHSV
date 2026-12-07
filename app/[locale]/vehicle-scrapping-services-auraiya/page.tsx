import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { getAlternates } from "@/lib/seo/getAlternates"
import AuraiyaScrappingClient from "@/components/AuraiyaScrappingClient"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale === "hi" ? "hi" : "en"
  const isHindi = typedLocale === "hi"
  const alternates = getAlternates(typedLocale, "/vehicle-scrapping-services-auraiya")

  const title = isHindi
    ? "औरैया में वाहन स्क्रैपिंग सेवाएं — अधिकृत RVSF, मुफ्त डोरस्टेप पिकअप | ScrapCentre"
    : "Vehicle Scrapping Services in Auraiya | ScrapCentre"
  const description = isHindi
    ? "औरैया में अधिकृत वाहन स्क्रैपिंग सेवाएं। पुरानी कार, बाइक, ट्रक, बस और ऑटो के लिए मुफ्त डोरस्टेप पिकअप, सरकारी जमा प्रमाणपत्र (CoD) और आरसी रद्दीकरण सहायता।"
    : "Looking for vehicle scrapping services in Auraiya? Get free vehicle valuation, free doorstep pickup, RC cancellation assistance and an official Certificate of Deposit through ScrapCentre’s authorised RVSF."

  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      locale: isHindi ? "hi_IN" : "en_IN",
      siteName: "ScrapCentre",
      type: "website",
      images: [
        {
          url: "/logo.png",
          width: 1200,
          height: 630,
          alt: "ScrapCentre Auraiya Vehicle Scrapping Services",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/logo.png"],
    },
  }
}

export default async function VehicleScrappingServicesAuraiyaPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const typedLocale = locale === "hi" ? "hi" : "en"
  setRequestLocale(typedLocale)

  const isHindi = typedLocale === "hi"
  const pageUrl = `https://www.scrapcentre.com${isHindi ? "/hi" : ""}/vehicle-scrapping-services-auraiya`
  const homeUrl = `https://www.scrapcentre.com${isHindi ? "/hi" : "/"}`

  // 1. WebPage Schema
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: isHindi
      ? "औरैया में वाहन स्क्रैपिंग सेवाएं | ScrapCentre"
      : "Vehicle Scrapping Services in Auraiya | ScrapCentre",
    description: isHindi
      ? "औरैया में आधिकारिक अधिकृत वाहन स्क्रैपिंग सेवाएं। परिवहन पोर्टल से तुरंत जमा प्रमाणपत्र (CoD) और मुफ्त डोरस्टेप पिकअप।"
      : "Official authorized vehicle scrapping services in Auraiya. Instant Certificate of Deposit (CoD) via Parivahan, RC cancellation and free doorstep pickup.",
    isPartOf: { "@id": "https://www.scrapcentre.com/#website" },
    about: { "@id": `${pageUrl}#service` },
    publisher: { "@id": "https://www.scrapcentre.com/#organization" },
    inLanguage: isHindi ? "hi-IN" : "en-IN",
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: "https://www.scrapcentre.com/logo.png",
    },
  }

  // 2. BreadcrumbList Schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isHindi ? "मुख्य पृष्ठ" : "Home",
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: isHindi ? "औरैया वाहन स्क्रैपिंग" : "Vehicle Scrapping Services Auraiya",
        item: pageUrl,
      },
    ],
  }

  // 3. LocalBusiness / AutomotiveBusiness Schema for RVSF serving Auraiya
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": ["AutomotiveBusiness", "LocalBusiness"],
    "@id": `${pageUrl}#localbusiness`,
    name: "ScrapCentre - Registered Vehicle Scrapping Facility Auraiya Service",
    url: pageUrl,
    telephone: "+91-9839447733",
    email: "contact@scrapcentre.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "26-A & B, Block-E, Panki, Kalpi Road",
      addressLocality: "Kanpur (Serving Auraiya)",
      addressRegion: "Uttar Pradesh",
      postalCode: "208020",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "26.4648",
      longitude: "79.5094",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "19:00",
      },
    ],
    priceRange: "₹₹",
  }

  // 4. Service Schema
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: isHindi
      ? "औरैया में वाहन स्क्रैपिंग सेवाएं | ScrapCentre"
      : "Vehicle Scrapping Services in Auraiya by ScrapCentre",
    serviceType: isHindi
      ? "वाहन स्क्रैपिंग, RVSF जमा प्रमाणपत्र (CoD) और UP-79 RC रद्दीकरण सहायता"
      : "Vehicle scrapping, RVSF Certificate of Deposit (CoD) issuance and UP-79 RC cancellation support",
    description: isHindi
      ? "औरैया में अधिकृत RVSF प्रक्रिया के तहत अपनी गाड़ी को कानूनी रूप से स्क्रैप करें और सर्वोत्तम मूल्य, मुफ्त डोरस्टेप पिकअप और सरकारी CoD प्राप्त करें।"
      : "Scrap your vehicle legally in Auraiya through an authorised RVSF and get the best value, free doorstep pickup and official Certificate of Deposit (CoD).",
    url: pageUrl,
    provider: { "@id": `${pageUrl}#localbusiness` },
    areaServed: [
      { "@type": "City", name: "Auraiya" },
      { "@type": "AdministrativeArea", name: "Auraiya District" },
      { "@type": "AdministrativeArea", name: "Uttar Pradesh" },
    ],
  }

  // 5. FAQ Schema (Exact 8 FAQs from user prompt)
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: [
      {
        "@type": "Question",
        name: isHindi
          ? "मैं औरैया में अपना वाहन कहाँ स्क्रैप करवा सकता हूँ?"
          : "Where can I get my vehicle scrapped in Auraiya?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "स्क्रैपसेंटर मुफ्त डोरस्टेप पिकअप के साथ औरैया में एक अधिकृत वाहन स्क्रैपिंग केंद्र के रूप में सेवा प्रदान करता है। आपके वाहन को प्रसंस्करण के लिए 26-A & B, ब्लॉक-E, पनकी, कालपी रोड, कानपुर स्थित इसके अधिकृत RVSF में ले जाया जाता है। शुरुआत करने के लिए वेबसाइट या व्हाट्सएप के माध्यम से अपना वाहन नंबर साझा करें।"
            : "ScrapCentre serves Auraiya as an authorised vehicle scrapping center in Auraiya, with free doorstep pickup. Your vehicle is taken to its authorised RVSF at 26-A & B, Block-E, Panki, Kalpi Road, Kanpur, for processing. Share your vehicle number through the website or WhatsApp to begin.",
        },
      },
      {
        "@type": "Question",
        name: isHindi
          ? "क्या स्क्रैपसेंटर औरैया की सेवा करने वाला एक अधिकृत RVSF है?"
          : "Is ScrapCentre an authorised RVSF serving Auraiya?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "हाँ। स्क्रैपसेंटर एक RTO-अधिकृत RVSF संचालित करता है जो प्रसंस्करण के बाद जमा प्रमाणपत्र (CoD) जारी करता है। औरैया में सरकार द्वारा अधिकृत RVSF सेवाओं के लिए, जिले से वाहन एकत्र किए जाते हैं और कानपुर स्थित अधिकृत सुविधा में संसाधित किए जाते हैं।"
            : "Yes. ScrapCentre operates an RTO-authorised RVSF that issues a Certificate of Deposit after processing. For government authorized RVSF services in Auraiya, vehicles are collected from the district and processed at the authorised facility in Kanpur.",
        },
      },
      {
        "@type": "Question",
        name: isHindi
          ? "वाहन पिकअप के लिए औरैया के किन इलाकों को कवर किया गया है?"
          : "Which localities in Auraiya are covered for vehicle pickup?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "पिकअप व्यवस्था में दिबियापुर, बिधूना, अछल्दा, अजीतमल, औरैया सिटी, फफूंद, एरवाकटरा, सहार, भाग्यनगर, अटासू, पाता और कुदरकोट शामिल हैं। इसमें दिबियापुर, औरैया में वाहन स्क्रैपिंग सेवाएं शामिल हैं। यदि आपका इलाका सूचीबद्ध नहीं है, तो उपलब्धता की जांच के लिए व्हाट्सएप पर संपर्क करें।"
            : "Pickup arrangements cover Dibiyapur, Bidhuna, Achhalda, Ajitmal, Auraiya City, Phaphund, Erwakatra, Sahar, Bhagyanagar, Atasu, Pata and Kudarkot. This includes vehicle scrapping services in Dibiyapur, Auraiya. If your locality isn't listed, contact us on WhatsApp to check availability.",
        },
      },
      {
        "@type": "Question",
        name: isHindi
          ? "क्या मैं औरैया में पुराना ट्रक, बस या वाणिज्यिक वाहन स्क्रैप करवा सकता हूँ?"
          : "Can I get an old truck, bus or commercial vehicle scrapped in Auraiya?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "हाँ। स्क्रैपसेंटर पुराने, क्षतिग्रस्त और अनुपयोगी ट्रकों, बसों और वाणिज्यिक वाहनों के लिए पूछताछ स्वीकार करता है। औरैया में ट्रक स्क्रैपिंग, बस स्क्रैपिंग और वाणिज्यिक वाहन स्क्रैपिंग पूछताछ का मूल्यांकन किया जा सकता है। न चलने वाले वाहनों के लिए टोइंग सहायता उपलब्ध है।"
            : "Yes. ScrapCentre accepts enquiries for old, damaged and end-of-life trucks, buses and commercial vehicles. Truck scrapping, bus scrapping and commercial vehicle scrapping in Auraiya enquiries can be assessed. Towing support is available for vehicles that cannot run.",
        },
      },
      {
        "@type": "Question",
        name: isHindi
          ? "क्या औरैया में ऑटो-रिक्शा और ई-रिक्शा स्क्रैपिंग के लिए पात्र हैं?"
          : "Are auto-rickshaws and e-rickshaws eligible for scrapping in Auraiya?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "ऑटो-रिक्शा और ई-रिक्शा सहित पुराने या अनफिट तिपहिया वाहनों की उपयुक्त अधिकृत स्क्रैपिंग प्रक्रिया के लिए जांच की जा सकती है। औरैया में ऑटो रिक्शा स्क्रैपिंग या ई-रिक्शा स्क्रैपिंग की पात्रता जांचने के लिए अपने वाहन विवरण के साथ स्क्रैपसेंटर से संपर्क करें।"
            : "Old or unfit three-wheelers, including auto-rickshaws and e-rickshaws, can be checked for the appropriate authorised scrapping process. Contact ScrapCentre with your vehicle details to check eligibility for auto rickshaw scrapping or e rickshaw scrapping in Auraiya.",
        },
      },
      {
        "@type": "Question",
        name: isHindi
          ? "औरैया में वाहन के स्क्रैप मूल्य की गणना कैसे की जाती है?"
          : "How is the scrap value of a vehicle calculated in Auraiya?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "औरैया में आपका वाहन स्क्रैप मूल्य इसकी श्रेणी, वजन, आयु, भौतिक स्थिति, पूर्णता और प्रचलित स्क्रैप धातु दरों पर निर्भर करता है। स्क्रैपसेंटर औरैया में मुफ्त वाहन मूल्यांकन प्रदान करता है, जिसमें अनुमान प्राप्त करने के बाद आगे बढ़ने का कोई दायित्व नहीं है।"
            : "Your vehicle scrap price in Auraiya depends on its category, weight, age, physical condition, completeness and prevailing scrap metal rates. ScrapCentre provides a free vehicle valuation in Auraiya, with no obligation to proceed after receiving the estimate.",
        },
      },
      {
        "@type": "Question",
        name: isHindi
          ? "क्या स्क्रैपसेंटर वाहन स्क्रैपिंग के बाद आरसी रद्दीकरण में मदद करता है?"
          : "Does ScrapCentre help with RC cancellation after vehicle scrapping?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "हाँ। स्क्रैपसेंटर स्क्रैपिंग प्रक्रिया के हिस्से के रूप में औरैया में कागजी कार्रवाई और वाहन पंजीकरण रद्दीकरण में मालिकों की सहायता करता है। टीम औरैया में वाहन स्क्रैपिंग आरसी औपचारिकताओं के लिए पंजीकृत मालिक से आवश्यक दस्तावेजों की भी व्याख्या करती है।"
            : "Yes. ScrapCentre assists owners with the paperwork and vehicle registration cancellation in Auraiya as part of the scrapping process. The team also explains the documents required from the registered owner for the vehicle scrapping RC in Auraiya formalities.",
        },
      },
      {
        "@type": "Question",
        name: isHindi
          ? "कार और बाइक मालिक वाहन-विशिष्ट स्क्रैपिंग जानकारी कहाँ पा सकते हैं?"
          : "Where can car and bike owners find vehicle-specific scrapping information?",
        acceptedAnswer: {
          "@type": "Answer",
          text: isHindi
            ? "दोनों श्रेणियों के लिए अलग-अलग गाइड उपलब्ध हैं। प्रासंगिक विवरण के लिए चार पहिया स्क्रैपिंग पेज या दोपहिया स्क्रैपिंग पेज पर जाएं। दोनों अधिकृत RVSF प्रक्रिया का पालन करते हैं।"
            : "Separate guides are available for both categories. Visit the four-wheeler scrapping page or the two-wheeler scrapping page for relevant details. Both follow the authorised RVSF process.",
        },
      },
    ],
  }

  // 6. HowTo Schema
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${pageUrl}#howto`,
    name: isHindi
      ? "औरैया में वाहन स्क्रैपिंग कैसे काम करता है: चार चरणों की प्रक्रिया"
      : "Your Vehicle’s Journey from Pickup to Official Documentation in Auraiya",
    description: isHindi
      ? "औरैया में अपने वाहन को स्क्रैप करने और जमा प्रमाणपत्र प्राप्त करने की 4-चरणीय सरल प्रक्रिया।"
      : "ScrapCentre coordinates the collection, required formalities and authorised processing in Auraiya across four stages.",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: isHindi ? "अपना नंबर और इलाका साझा करें" : "Share Your Number & Locality",
        text: isHindi
          ? "हमारी वेबसाइट या व्हाट्सएप पर अपना वाहन नंबर और औरैया पिकअप क्षेत्र दर्ज करें।"
          : "Enter your vehicle number and Auraiya pickup area on our website or WhatsApp.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: isHindi ? "मुफ्त डोरस्टेप पिकअप" : "Free Doorstep Pickup",
        text: isHindi
          ? "एक बार स्क्रैपिंग की पुष्टि होने के बाद, स्क्रैपसेंटर न चलने वाले वाहनों के लिए टोइंग सहायता के साथ मुफ्त डोरस्टेप संग्रह की व्यवस्था करता है।"
          : "Once scrapping is confirmed, ScrapCentre arranges free doorstep collection in Auraiya with towing support for non-running vehicles.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: isHindi ? "दस्तावेज और आरसी रद्दीकरण" : "Documents & RC Cancellation",
        text: isHindi
          ? "संग्रह की व्यवस्था होने पर मांगे गए कागजात तैयार रखें। स्क्रैपसेंटर कागजी कार्रवाई और आरसी रद्दीकरण औपचारिकताओं में सहायता करता है।"
          : "Keep the requested papers ready when collection is arranged. ScrapCentre guides you through paperwork and RC cancellation formalities.",
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: isHindi ? "भुगतान और जमा प्रमाणपत्र" : "Payment & Certificate of Deposit",
        text: isHindi
          ? "अधिकृत RVSF में प्रसंस्करण के बाद आपको लागू भुगतान और जमा प्रमाणपत्र (CoD) प्राप्त होता है।"
          : "After processing at the authorised RVSF, you receive the applicable payment along with a Certificate of Deposit for Auraiya vehicle scrapping.",
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <AuraiyaScrappingClient />
    </>
  )
}
