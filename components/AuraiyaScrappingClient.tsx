"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useParams } from "next/navigation"
import Link from "next/link"
import LoadingScreen from "@/components/LoadingScreen"
import {
  Check,
  ArrowRight,
  Phone,
  MessageCircle,
  MapPin,
  Mail,
  ShieldCheck,
  FileText,
  Truck,
  Car,
  Bike,
  Bus,
  HelpCircle,
  ChevronDown,
  Leaf,
  Building2,
  Scale,
  Zap,
  ClipboardList,
  Disc,
  BatteryCharging,
  Headphones,
  Wrench,
  Calendar,
  Key,
  Link2,
  IndianRupee,
} from "lucide-react"

export default function AuraiyaScrappingClient() {
  const params = useParams()
  const isHindi = params?.locale === "hi"
  const [loading, setLoading] = useState(true)

  // FAQ state (only 1 open by default, single open accordion)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const toggleFaq = (idx: number) => {
    setOpenFaq((prev) => (prev === idx ? null : idx))
  }

  // Modal state
  const [showTeamModal, setShowTeamModal] = useState<boolean>(false)

  // Auto-rotating highlight for 3 Key Advantage cards
  const [activeAdvantageIndex, setActiveAdvantageIndex] = useState<number>(0)
  const [isAdvantageHovered, setIsAdvantageHovered] = useState<boolean>(false)

  useEffect(() => {
    if (isAdvantageHovered) return
    const timer = setInterval(() => {
      setActiveAdvantageIndex((prev) => (prev + 1) % 3)
    }, 2800)
    return () => clearInterval(timer)
  }, [isAdvantageHovered])

  // City Hero Config for Auraiya
  const cityHeroConfig = {
    titleEn: "Vehicle Scrapping Services in Auraiya",
    titleSubEn: "— A Clear Route to Responsible Vehicle Scrapping in Auraiya",
    titleHi: "औरैया में वाहन स्क्रैपिंग सेवाएं",
    titleSubHi: "— औरैया में जिम्मेदार वाहन स्क्रैपिंग का एक स्पष्ट मार्ग",
    descriptionEn:
      "Arrange vehicle scrapping in Auraiya for your old, damaged, or end-of-life vehicle with free valuation and doorstep pickup. ScrapCentre also assists with RC cancellation and paperwork, along with a Certificate of Deposit through an authorised RVSF.",
    descriptionHi:
      "अपने पुराने, क्षतिग्रस्त या जीवन-अंत वाहन के लिए मुफ्त मूल्यांकन और डोरस्टेप पिकअप के साथ औरैया में वाहन स्क्रैपिंग की व्यवस्था करें। स्क्रैपसेंटर एक अधिकृत RVSF के माध्यम से जमा प्रमाणपत्र (CoD) के साथ-साथ आरसी रद्दीकरण और कागजी कार्रवाई में भी सहायता करता है।",
    trustBadges: [
      { en: "RTO Authorised RVSF", hi: "RTO अधिकृत RVSF" },
      { en: "Instant COD Issued", hi: "तुरंत COD जारी" },
      { en: "Free Doorstep Pickup", hi: "मुफ्त डोरस्टेप पिकअप" },
      { en: "RC Cancellation Support", hi: "RC रद्दीकरण सहायता" },
    ],
    phoneTel: "+919839447733",
    phoneDisplay: "+91-9839447733",
    whatsappUrl:
      "https://wa.me/919839447733?text=Hello%20ScrapCentre,%20I%20have%20a%20vehicle%20to%20scrap%20in%20Auraiya.",
    facilityLocation: "26-A & B, Block-E, Panki, Kalpi Road, Kanpur - 208020 (Serving Auraiya)",
  }

  // 1. Vehicle Categories (Exact 9 from Kanpur component architecture)
  const vehicleCategories = [
    {
      id: "cars",
      num: "01",
      icon: Car,
      title: isHindi ? "कारें (Cars)" : "Cars",
      badge: isHindi ? "लोकप्रिय" : "Popular",
      desc: isHindi
        ? "निजी या वाणिज्यिक कारें, हैचबैक, सेडान और एसयूवी को पारदर्शी वजन मूल्यांकन, अधिकृत डी-पॉल्यूशन और आधिकारिक जमा प्रमाणपत्र (CoD) के साथ कानूनी रूप से स्क्रैप करें।"
        : "Scrap your private or commercial cars, hatchbacks, sedans, and SUVs legally with transparent kerb weight valuation, authorized depollution, and official Certificate of Deposit.",
      linkText: isHindi ? "मेरी कार स्क्रैप करें" : "Scrap My Car",
      href: "/four-wheeler-scrapping-kanpur",
      isExternal: false,
    },
    {
      id: "bikes",
      num: "02",
      icon: Bike,
      title: isHindi ? "बाइक और टू-व्हीलर" : "Two-Wheelers",
      badge: isHindi ? "2-व्हीलर" : "2-Wheeler",
      desc: isHindi
        ? "मोटरसाइकिल, स्कूटर और मोपेड को उचित चेसिस कटिंग और यूपी-79 आरसी रद्दीकरण सहायता के साथ स्क्रैप किया जाता है ताकि रोड टैक्स छूट और कानूनी डी-रजिस्ट्रेशन मिल सके।"
        : "Motorcycles, scooters, and mopeds scrapped with proper chassis cutting and UP-79 RC cancellation support for road tax benefits and legal de-registration.",
      linkText: isHindi ? "मेरी बाइक स्क्रैप करें" : "Scrap My Bike",
      href: "/two-wheeler-scrapping-kanpur",
      isExternal: false,
    },
    {
      id: "trucks",
      num: "03",
      icon: Truck,
      title: isHindi ? "ट्रक और मिनी ट्रक" : "Truck & Mini Truck",
      badge: isHindi ? "हैवी ड्यूटी" : "Heavy Duty",
      desc: isHindi
        ? "जो मालवाहक वाहन अब उपयोग के लिए उपयुक्त नहीं हैं, उन्हें औरैया में ट्रक स्क्रैपिंग के लिए माना जा सकता है। न चलने वाले वाहनों के लिए टोइंग सहायता के साथ औरैया में मिनी ट्रक स्क्रैपिंग के बारे में पूछताछ करें।"
        : "Goods carriers that are no longer fit for use can be considered for truck scrapping in Auraiya. Enquire about mini truck scrapping in Auraiya, with towing support available for vehicles that cannot run.",
      linkText: isHindi ? "मेरा ट्रक स्क्रैप करें" : "Scrap My Truck",
      href: "/know-your-valuation",
      isExternal: false,
    },
    {
      id: "buses",
      num: "04",
      icon: Bus,
      title: isHindi ? "बस (Bus)" : "Bus",
      badge: isHindi ? "कमर्शियल" : "Commercial",
      desc: isHindi
        ? "पुरानी या अनफिट बस को रिटायर करने की योजना बना रहे ऑपरेटरों के लिए, औरैया में बस स्क्रैपिंग में पिकअप व्यवस्था और आवश्यक औपचारिकताओं में सहायता शामिल है। इसमें स्कूल बस स्क्रैपिंग पूछताछ भी शामिल है।"
        : "For operators looking to retire an old or unfit bus, bus scrapping in Auraiya includes collection arrangements and help with the required formalities. This also covers enquiries for school bus scrapping in Auraiya.",
      linkText: isHindi ? "मेरी बस स्क्रैप करें" : "Scrap My Bus",
      href: "/know-your-valuation",
      isExternal: false,
    },
    {
      id: "auto",
      num: "05",
      icon: Zap,
      title: isHindi ? "ऑटो और ई-रिक्शा" : "Auto & E-Rickshaw",
      badge: isHindi ? "3-व्हीलर" : "3-Wheeler",
      desc: isHindi
        ? "स्क्रैपसेंटर पात्र ऑटो, टेम्पो और इलेक्ट्रिक तिपहिया वाहनों के साथ सहायता करता है। औरैया में ऑटो रिक्शा स्क्रैपिंग सहित तिपहिया, टेम्पो या ई-रिक्शा स्क्रैपिंग के बारे में पूछें।"
        : "ScrapCentre assists with eligible autos, tempos and electric three-wheelers. Ask about three wheeler scrapping, tempo scrapping or e rickshaw scrapping in Auraiya, including auto rickshaw scrapping in Auraiya.",
      linkText: isHindi ? "मेरा ऑटो स्क्रैप करें" : "Scrap My Auto",
      href: "/know-your-valuation",
      isExternal: false,
    },
    {
      id: "tractor",
      num: "06",
      icon: Wrench,
      title: isHindi ? "ट्रैक्टर और कृषि वाहन" : "Tractor & Agri Vehicles",
      badge: isHindi ? "कृषि वाहन" : "Agriculture",
      desc: isHindi
        ? "जो ट्रैक्टर अनुपयोगी पड़ा है या क्षतिग्रस्त हो गया है, उसे औरैया में ट्रैक्टर स्क्रैपिंग के लिए माना जा सकता है। औरैया में कृषि वाहन स्क्रैपिंग पूछताछ के लिए भी सहायता उपलब्ध है।"
        : "A tractor that has stood unused or become damaged may be considered for tractor scrapping in Auraiya. Support is also available for enquiries about agricultural vehicle scrapping in Auraiya.",
      linkText: isHindi ? "मेरा कृषि वाहन स्क्रैप करें" : "Scrap My Agri Vehicle",
      href: "/know-your-valuation",
      isExternal: false,
    },
    {
      id: "commercial",
      num: "07",
      icon: Building2,
      title: isHindi ? "कमर्शियल वाहन और बेड़े" : "Commercial Vehicles & Fleets",
      badge: isHindi ? "फ्लीट" : "Fleet Support",
      desc: isHindi
        ? "जब व्यावसायिक वाहन अपने उपयोगी जीवन के अंत तक पहुंच जाते हैं, तो औरैया में वाणिज्यिक वाहन स्क्रैपिंग उन्हें अधिकृत प्रक्रिया में ले जाने में मदद कर सकती है। सरकारी, पुलिस, रक्षा और एम्बुलेंस वाहनों सहित फ्लीट वाहन स्क्रैपिंग की पात्रता जांचने के लिए हमसे संपर्क करें।"
        : "When business vehicles reach the end of their usable life, commercial vehicle scrapping in Auraiya can help move them into the authorised process. Contact us to check eligibility for fleet vehicle scrapping in Auraiya, including government, police, defence and ambulance vehicles.",
      linkText: isHindi ? "कमर्शियल वाहन स्क्रैप करें" : "Scrap My Commercial Vehicle",
      href: "/know-your-valuation",
      isExternal: false,
    },
    {
      id: "ev",
      num: "08",
      icon: BatteryCharging,
      title: isHindi ? "इलेक्ट्रिक वाहन (EVs)" : "Electric Vehicles",
      badge: isHindi ? "ग्रीन स्क्रैप" : "Green Scrap",
      desc: isHindi
        ? "क्षतिग्रस्त या अब उपयोग में न आने वाले इलेक्ट्रिक वाहनों का मूल्यांकन उपयुक्त अधिकृत मार्ग के लिए किया जा सकता है। औरैया में ईवी स्क्रैपिंग की पात्रता जांचने के लिए स्क्रैपसेंटर से संपर्क करें।"
        : "Electric vehicles that are damaged or no longer in use can be assessed for the appropriate authorised route. Contact ScrapCentre to check eligibility for EV scrapping in Auraiya.",
      linkText: isHindi ? "मेरा EV स्क्रैप करें" : "Scrap My EV",
      href: "/know-your-valuation",
      isExternal: false,
    },
    {
      id: "other",
      num: "09",
      icon: HelpCircle,
      title: isHindi ? "कुछ और? (Something Else?)" : "Something Else?",
      badge: isHindi ? "कस्टम" : "Direct Support",
      desc: isHindi
        ? "क्या आपके पास इन श्रेणियों के बाहर कोई वाहन है? हमें इसका प्रकार और स्थिति बताएं ताकि हम जांच सकें कि यह अधिकृत स्क्रैपिंग के लिए योग्य है या नहीं।"
        : "Have a vehicle outside these categories? Tell us its type and condition so we can check whether it qualifies for authorised scrapping.",
      linkText: isHindi ? "व्हाट्सएप पर पूछें" : "Ask on WhatsApp",
      href: "https://wa.me/919839447733?text=Hello%20ScrapCentre,%20I%20have%20a%20vehicle%20to%20scrap%20in%20Auraiya.",
      isExternal: true,
    },
  ]

  // 2. 4-Step Scrapping Process (Exact text from prompt)
  const processSteps = [
    {
      num: "01",
      icon: MapPin,
      badge: "AT YOUR DOORSTEP",
      title: isHindi ? "अपना नंबर और इलाका साझा करें" : "Share Your Number & Locality",
      desc: "Enter your vehicle number and Auraiya pickup area on our website or WhatsApp. The team shares an estimated value and confirms your collection slot on WhatsApp for vehicle scrapping home service in Auraiya.",
      descHi:
        "हमारी वेबसाइट या व्हाट्सएप पर अपना वाहन नंबर और औरैया पिकअप क्षेत्र दर्ज करें। टीम अनुमानित मूल्य साझा करती है और औरैया में वाहन स्क्रैपिंग होम सर्विस के लिए व्हाट्सएप पर आपके पिकअप स्लॉट की पुष्टि करती है।",
      footerStep: "STEP 01",
    },
    {
      num: "02",
      icon: Truck,
      badge: "FREE PICKUP",
      title: isHindi ? "मुफ्त डोरस्टेप पिकअप" : "Free Doorstep Pickup",
      desc: "No need to bring the vehicle to a facility. Once scrapping is confirmed, ScrapCentre arranges free doorstep collection, with towing support for non-running vehicles requiring damaged vehicle pickup or a vehicle collection service in Auraiya.",
      descHi:
        "वाहन को सुविधा केंद्र तक लाने की आवश्यकता नहीं है। एक बार स्क्रैपिंग की पुष्टि होने के बाद, स्क्रैपसेंटर मुफ्त डोरस्टेप संग्रह की व्यवस्था करता है, जिसमें औरैया में क्षतिग्रस्त वाहन पिकअप या वाहन संग्रह सेवा के लिए न चलने वाले वाहनों हेतु टोइंग सहायता शामिल है।",
      footerStep: "STEP 02",
    },
    {
      num: "03",
      icon: FileText,
      badge: "PAPERWORK",
      title: isHindi ? "दस्तावेज और आरसी रद्दीकरण" : "Documents & RC Cancellation",
      desc: "Keep the requested papers ready when the collection is arranged. ScrapCentre guides you through the vehicle scrapping paperwork in Auraiya and assists with the RC cancellation formalities required for the process.",
      descHi:
        "संग्रह की व्यवस्था होने पर मांगे गए कागजात तैयार रखें। स्क्रैपसेंटर औरैया में वाहन स्क्रैपिंग कागजी कार्रवाई के माध्यम से आपका मार्गदर्शन करता है और प्रक्रिया के लिए आवश्यक आरसी रद्दीकरण औपचारिकताओं में सहायता करता है।",
      footerStep: "STEP 03",
    },
    {
      num: "04",
      icon: ShieldCheck,
      badge: "AUTHORISED RVSF",
      title: isHindi ? "भुगतान और जमा प्रमाणपत्र" : "Payment & Certificate of Deposit",
      desc: "The final stage takes place after processing at the authorised RVSF. You receive the applicable payment along with a Certificate of Deposit for Auraiya vehicle scrapping as proof of completion.",
      descHi:
        "अंतिम चरण अधिकृत RVSF में प्रसंस्करण के बाद होता है। आपको समापन के प्रमाण के रूप में औरैया वाहन स्क्रैपिंग के लिए जमा प्रमाणपत्र (CoD) के साथ लागू भुगतान प्राप्त होता है।",
      footerStep: "STEP 04",
    },
  ]

  // 3. Value Factors Table (Exact 6 factors from prompt)
  const valueFactors = [
    {
      factor: "Vehicle category",
      factorHi: "वाहन श्रेणी",
      icon: Car,
      whatWeCheck: "Truck, bus, tractor, auto or other vehicle class",
      whatWeCheckHi: "ट्रक, बस, ट्रैक्टर, ऑटो या अन्य वाहन श्रेणी",
      howItAffects: "The type of vehicle, whether it is a truck, bus, tractor, auto or another category.",
      howItAffectsHi: "वाहन का प्रकार, चाहे वह ट्रक, बस, ट्रैक्टर, ऑटो या कोई अन्य श्रेणी हो।",
    },
    {
      factor: "Overall weight",
      factorHi: "कुल वजन",
      icon: Scale,
      whatWeCheck: "Unladen kerb weight & recoverable tonnage",
      whatWeCheckHi: "कुल खाली वजन और पुनर्चक्रण योग्य टन भार",
      howItAffects: "The vehicle's weight helps establish the quantity of material available for assessment.",
      howItAffectsHi: "वाहन का वजन मूल्यांकन के लिए उपलब्ध सामग्री की मात्रा निर्धारित करने में मदद करता है।",
    },
    {
      factor: "Metal composition",
      factorHi: "धातु संरचना",
      icon: Disc,
      whatWeCheck: "Proportion of steel, iron, aluminium & copper",
      whatWeCheckHi: "स्टील, लोहा, एल्युमीनियम और तांबे का अनुपात",
      howItAffects: "The types and proportion of metals present can influence the estimated scrap value.",
      howItAffectsHi: "मौजूद धातुओं के प्रकार और अनुपात अनुमानित स्क्रैप मूल्य को प्रभावित कर सकते हैं।",
    },
    {
      factor: "Age of the vehicle",
      factorHi: "वाहन की आयु",
      icon: Calendar,
      whatWeCheck: "Manufacturing year, registration tenure & usage span",
      whatWeCheckHi: "निर्माण वर्ष, पंजीकरण अवधि और उपयोग अवधि",
      howItAffects: "How long the vehicle has been in use is considered during valuation.",
      howItAffectsHi: "मूल्यांकन के दौरान यह विचार किया जाता है कि वाहन कितने समय से उपयोग में है।",
    },
    {
      factor: "Physical condition",
      factorHi: "भौतिक स्थिति",
      icon: Key,
      whatWeCheck: "Rust, structural damage & condition of major parts",
      whatWeCheckHi: "जंग, क्षति और प्रमुख घटकों की स्थिति",
      howItAffects: "Rust, damage and the condition of its major components may affect the assessment.",
      howItAffectsHi: "जंग, क्षति और इसके प्रमुख घटकों की स्थिति मूल्यांकन को प्रभावित कर सकती है।",
    },
    {
      factor: "Completeness of the vehicle",
      factorHi: "वाहन की पूर्णता",
      icon: Link2,
      whatWeCheck: "Presence of engine, gearbox, battery & key parts",
      whatWeCheckHi: "इंजन, गियरबॉक्स, बैटरी और प्रमुख पुर्जों की उपस्थिति",
      howItAffects: "Missing parts or components can change the amount of material available for valuation.",
      howItAffectsHi: "लापता हिस्से या घटक मूल्यांकन के लिए उपलब्ध सामग्री की मात्रा को बदल सकते हैं।",
    },
  ]

  // 4. Auraiya Localities (Exact 12 from prompt)
  const auraiyaAreas = [
    "Dibiyapur",
    "Bidhuna",
    "Achhalda",
    "Ajitmal",
    "Auraiya City",
    "Phaphund",
    "Erwakatra",
    "Sahar",
    "Bhagyanagar",
    "Atasu",
    "Pata",
    "Kudarkot",
  ]

  // 5. FAQs (Exact 8 from prompt)
  const faqItems = [
    {
      q: "Where can I get my vehicle scrapped in Auraiya?",
      qHi: "मैं औरैया में अपना वाहन कहाँ स्क्रैप करवा सकता हूँ?",
      a: "ScrapCentre serves Auraiya as an authorised vehicle scrapping center in Auraiya, with free doorstep pickup. Your vehicle is taken to its authorised RVSF at 26-A & B, Block-E, Panki, Kalpi Road, Kanpur, for processing. Share your vehicle number through the website or WhatsApp to begin.",
      aHi: "स्क्रैपसेंटर मुफ्त डोरस्टेप पिकअप के साथ औरैया में एक अधिकृत वाहन स्क्रैपिंग केंद्र के रूप में सेवा प्रदान करता है। आपके वाहन को प्रसंस्करण के लिए 26-A & B, ब्लॉक-E, पनकी, कालपी रोड, कानपुर स्थित इसके अधिकृत RVSF में ले जाया जाता है। शुरुआत करने के लिए वेबसाइट या व्हाट्सएप के माध्यम से अपना वाहन नंबर साझा करें।",
    },
    {
      q: "Is ScrapCentre an authorised RVSF serving Auraiya?",
      qHi: "क्या स्क्रैपसेंटर औरैया की सेवा करने वाला एक अधिकृत RVSF है?",
      a: "Yes. ScrapCentre operates an RTO-authorised RVSF that issues a Certificate of Deposit after processing. For government authorized RVSF services in Auraiya, vehicles are collected from the district and processed at the authorised facility in Kanpur.",
      aHi: "हाँ। स्क्रैपसेंटर एक RTO-अधिकृत RVSF संचालित करता है जो प्रसंस्करण के बाद जमा प्रमाणपत्र (CoD) जारी करता है। औरैया में सरकार द्वारा अधिकृत RVSF सेवाओं के लिए, जिले से वाहन एकत्र किए जाते हैं और कानपुर स्थित अधिकृत सुविधा में संसाधित किए जाते हैं।",
    },
    {
      q: "Which localities in Auraiya are covered for vehicle pickup?",
      qHi: "वाहन पिकअप के लिए औरैया के किन इलाकों को कवर किया गया है?",
      a: "Pickup arrangements cover Dibiyapur, Bidhuna, Achhalda, Ajitmal, Auraiya City, Phaphund, Erwakatra, Sahar, Bhagyanagar, Atasu, Pata and Kudarkot. This includes vehicle scrapping services in Dibiyapur, Auraiya. If your locality isn't listed, contact us on WhatsApp to check availability.",
      aHi: "पिकअप व्यवस्था में दिबियापुर, बिधूना, अछल्दा, अजीतमल, औरैया सिटी, फफूंद, एरवाकटरा, सहार, भाग्यनगर, अटासू, पाता और कुदरकोट शामिल हैं। इसमें दिबियापुर, औरैया में वाहन स्क्रैपिंग सेवाएं शामिल हैं। यदि आपका इलाका सूचीबद्ध नहीं है, तो उपलब्धता की जांच के लिए व्हाट्सएप पर संपर्क करें।",
    },
    {
      q: "Can I get an old truck, bus or commercial vehicle scrapped in Auraiya?",
      qHi: "क्या मैं औरैया में पुराना ट्रक, बस या वाणिज्यिक वाहन स्क्रैप करवा सकता हूँ?",
      a: "Yes. ScrapCentre accepts enquiries for old, damaged and end-of-life trucks, buses and commercial vehicles. Truck scrapping, bus scrapping and commercial vehicle scrapping in Auraiya enquiries can be assessed. Towing support is available for vehicles that cannot run.",
      aHi: "हाँ। स्क्रैपसेंटर पुराने, क्षतिग्रस्त और अनुपयोगी ट्रकों, बसों और वाणिज्यिक वाहनों के लिए पूछताछ स्वीकार करता है। औरैया में ट्रक स्क्रैपिंग, बस स्क्रैपिंग और वाणिज्यिक वाहन स्क्रैपिंग पूछताछ का मूल्यांकन किया जा सकता है। न चलने वाले वाहनों के लिए टोइंग सहायता उपलब्ध है।",
    },
    {
      q: "Are auto-rickshaws and e-rickshaws eligible for scrapping in Auraiya?",
      qHi: "क्या औरैया में ऑटो-रिक्शा और ई-रिक्शा स्क्रैपिंग के लिए पात्र हैं?",
      a: "Old or unfit three-wheelers, including auto-rickshaws and e-rickshaws, can be checked for the appropriate authorised scrapping process. Contact ScrapCentre with your vehicle details to check eligibility for auto rickshaw scrapping or e rickshaw scrapping in Auraiya.",
      aHi: "ऑटो-रिक्शा और ई-रिक्शा सहित पुराने या अनफिट तिपहिया वाहनों की उपयुक्त अधिकृत स्क्रैपिंग प्रक्रिया के लिए जांच की जा सकती है। औरैया में ऑटो रिक्शा स्क्रैपिंग या ई-रिक्शा स्क्रैपिंग की पात्रता जांचने के लिए अपने वाहन विवरण के साथ स्क्रैपसेंटर से संपर्क करें।",
    },
    {
      q: "How is the scrap value of a vehicle calculated in Auraiya?",
      qHi: "औरैया में वाहन के स्क्रैप मूल्य की गणना कैसे की जाती है?",
      a: "Your vehicle scrap price in Auraiya depends on its category, weight, age, physical condition, completeness and prevailing scrap metal rates. ScrapCentre provides a free vehicle valuation in Auraiya, with no obligation to proceed after receiving the estimate.",
      aHi: "औरैया में आपका वाहन स्क्रैप मूल्य इसकी श्रेणी, वजन, आयु, भौतिक स्थिति, पूर्णता और प्रचलित स्क्रैप धातु दरों पर निर्भर करता है। स्क्रैपसेंटर औरैया में मुफ्त वाहन मूल्यांकन प्रदान करता है, जिसमें अनुमान प्राप्त करने के बाद आगे बढ़ने का कोई दायित्व नहीं है।",
    },
    {
      q: "Does ScrapCentre help with RC cancellation after vehicle scrapping?",
      qHi: "क्या स्क्रैपसेंटर वाहन स्क्रैपिंग के बाद आरसी रद्दीकरण में मदद करता है?",
      a: "Yes. ScrapCentre assists owners with the paperwork and vehicle registration cancellation in Auraiya as part of the scrapping process. The team also explains the documents required from the registered owner for the vehicle scrapping RC in Auraiya formalities.",
      aHi: "हाँ। स्क्रैपसेंटर स्क्रैपिंग प्रक्रिया के हिस्से के रूप में औरैया में कागजी कार्रवाई और वाहन पंजीकरण रद्दीकरण में मालिकों की सहायता करता है। टीम औरैया में वाहन स्क्रैपिंग आरसी औपचारिकताओं के लिए पंजीकृत मालिक से आवश्यक दस्तावेजों की भी व्याख्या करती है।",
    },
    {
      q: "Where can car and bike owners find vehicle-specific scrapping information?",
      qHi: "कार और बाइक मालिक वाहन-विशिष्ट स्क्रैपिंग जानकारी कहाँ पा सकते हैं?",
      a: "Separate guides are available for both categories. Visit the four-wheeler scrapping page or the two-wheeler scrapping page for relevant details. Both follow the authorised RVSF process.",
      aHi: "दोनों श्रेणियों के लिए अलग-अलग गाइड उपलब्ध हैं। प्रासंगिक विवरण के लिए चार पहिया स्क्रैपिंग पेज या दोपहिया स्क्रैपिंग पेज पर जाएं। दोनों अधिकृत RVSF प्रक्रिया का पालन करते हैं।",
    },
  ]

  const sectionVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.65,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.05,
      },
    },
  }

  const cardFadeIn = {
    hidden: { opacity: 0, y: 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  }

  if (loading) {
    return <LoadingScreen onComplete={() => setLoading(false)} />
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ─────────────────────────────────────────────────────────────
          SECTION 1: HERO SECTION (Exact Kanpur Design)
      ───────────────────────────────────────────────────────────── */}
      <section className="relative w-full pt-24 sm:pt-28 md:pt-28 lg:pt-16 pb-8 sm:pb-10 lg:pb-12 bg-white overflow-hidden border-b border-slate-100">
        {/* Kanpur Hero Background Car Image */}
        <div
          className="absolute inset-0 pointer-events-none bg-no-repeat bg-right-top bg-contain z-0 hidden sm:block"
          style={{ backgroundImage: "url('/Locationimg/kanpurbg.png')" }}
        />

        {/* Soft Ambient Light Effects */}
        <div className="absolute -left-24 top-8 w-96 h-96 bg-red-100/30 rounded-full blur-3xl pointer-events-none -z-0" />
        <div className="absolute -right-24 top-16 w-96 h-96 bg-emerald-50/40 rounded-full blur-3xl pointer-events-none -z-0" />
        <div className="absolute top-0 left-1/3 w-96 h-64 bg-red-50/20 rounded-full blur-3xl pointer-events-none -z-0" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          {/* Top Half: Left-Aligned Content Area */}
          <div className="max-w-2xl sm:max-w-3xl lg:max-w-4xl text-left pt-4 sm:pt-5 lg:pt-6">
            {/* Top Tagline Pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 bg-[#FFF0F0] border border-[#FFD6D6] text-[#E31E24] text-xs font-bold px-4 py-1.5 rounded-full shadow-xs mb-3.5 sm:mb-4"
            >
              <Leaf className="w-3.5 h-3.5 text-[#E31E24] fill-[#E31E24]" />
              <span>{isHindi ? "वाहन स्क्रैपिंग सेवाएं औरैया" : "Vehicle Scrapping Services Auraiya"}</span>
            </motion.div>

            {/* 1. Main Headline (H1) */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-2 sm:mt-0 text-2xl sm:text-3xl lg:text-[2.25rem] xl:text-[2.5rem] font-black text-slate-900 tracking-tight leading-[1.2] mb-3.5 sm:mb-4 text-left"
            >
              <span className="block">{isHindi ? cityHeroConfig.titleHi : cityHeroConfig.titleEn}</span>
              <span className="block text-[#E31E24] mt-2 sm:mt-2.5">
                {isHindi ? cityHeroConfig.titleSubHi : cityHeroConfig.titleSubEn}
              </span>
            </motion.h1>

            {/* 2. Supporting Text */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-slate-600 text-sm sm:text-base lg:text-[17px] font-normal leading-relaxed mb-5 sm:mb-6 max-w-2xl text-left"
            >
              {isHindi ? cityHeroConfig.descriptionHi : cityHeroConfig.descriptionEn}
            </motion.p>

            {/* 3. Four Trust Badges in Left-Aligned Row */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-wrap items-center justify-start gap-2 sm:gap-2.5 mb-6 sm:mb-7"
            >
              {cityHeroConfig.trustBadges.map((b, i) => (
                <div
                  key={i}
                  className="inline-flex items-center gap-1.5 sm:gap-2 bg-white border border-red-200/80 hover:border-red-300 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
                >
                  <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-red-100 text-[#E31E24] flex items-center justify-center text-[9px] sm:text-[10px] font-black shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>{isHindi ? b.hi : b.en}</span>
                </div>
              ))}
            </motion.div>

            {/* 4. Dual Primary CTA Action Row */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3 sm:gap-3.5 mb-6 sm:mb-7 lg:mb-8"
            >
              <Link
                href="/know-your-valuation"
                className="c-button--gooey inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl bg-[#E31E24] text-white border-2 border-[#E31E24] font-extrabold text-xs sm:text-sm lg:text-base tracking-wide shadow-md shadow-red-500/20 relative overflow-hidden cursor-pointer w-full sm:w-auto min-w-[190px]"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <span>{isHindi ? "मुफ्त मूल्यांकन प्राप्त करें" : "Get Free Valuation"}</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
                <div className="c-button__blobs">
                  <div />
                  <div />
                  <div />
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setShowTeamModal(true)}
                className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl bg-white border border-slate-300 hover:border-[#E31E24] hover:bg-red-50/50 text-slate-800 hover:text-[#E31E24] font-bold text-xs sm:text-sm lg:text-base tracking-wide shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer w-full sm:w-auto min-w-[190px]"
              >
                <Phone className="w-4 h-4 text-[#E31E24]" />
                <span>{isHindi ? "हमारी टीम से बात करें" : "Talk to Our Team"}</span>
              </button>
            </motion.div>
          </div>

          {/* Clean Horizontal Divider Line */}
          <div className="w-full border-t border-slate-100 mb-5 sm:mb-6 lg:mb-7" />

          {/* 5. Three Key Advantage Cards - Sequentially Auto-Highlighted */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5 w-full"
            onMouseEnter={() => setIsAdvantageHovered(true)}
            onMouseLeave={() => setIsAdvantageHovered(false)}
          >
            {[
              {
                num: "01",
                icon: ShieldCheck,
                title: isHindi ? "अधिकृत RVSF" : "Authorised RVSF",
                desc: isHindi
                  ? "प्रमाणित स्क्रैपिंग के साथ MoRTH दिशानिर्देशों के तहत पंजीकृत अधिकृत RVSF सुविधा"
                  : "MoRTH registered authorised RVSF facility processing Auraiya vehicles with certified scrapping",
              },
              {
                num: "02",
                icon: Truck,
                title: isHindi ? "मुफ्त डोरस्टेप पिकअप" : "Free Doorstep Pickup",
                desc: isHindi
                  ? "दिबियापुर, बिधूना और अछल्दा सहित सभी औरैया इलाकों में डोरस्टेप टोइंग और फ्लैटबेड कलेक्शन"
                  : "Doorstep towing and flatbed collection across all Auraiya tehsils including Dibiyapur & Bidhuna",
              },
              {
                num: "03",
                icon: FileText,
                title: isHindi ? "तुरंत COD जारी" : "Instant COD Issued",
                desc: isHindi
                  ? "रोड टैक्स छूट और नए वाहन खरीद लाभ के लिए आधिकारिक जमा प्रमाणपत्र (CoD)"
                  : "Official Certificate of Deposit (CoD) for road tax rebates and new vehicle purchase discounts",
              },
            ].map((card, idx) => {
              const isActive = activeAdvantageIndex === idx
              const IconComp = card.icon
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setActiveAdvantageIndex(idx)}
                  className={`relative bg-white rounded-2xl p-4 sm:p-5 lg:p-6 text-left transition-all duration-500 ease-out cursor-pointer overflow-hidden ${
                    isActive
                      ? "border border-[#E31E24] shadow-xl shadow-red-500/10 -translate-y-1 sm:-translate-y-1.5 ring-1 ring-[#E31E24]/20"
                      : "border border-slate-200/80 shadow-xs hover:border-[#E31E24]/60 translate-y-0"
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#E31E24] to-transparent transition-opacity duration-500 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <div className="flex items-start justify-between mb-3.5 sm:mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all duration-500 ${
                        isActive
                          ? "bg-[#E31E24] text-white shadow-md shadow-red-500/25 scale-105"
                          : "bg-red-50 text-[#E31E24]"
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span
                      className={`font-black text-lg sm:text-xl transition-colors duration-500 select-none ${
                        isActive ? "text-red-300" : "text-slate-300"
                      }`}
                    >
                      {card.num}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight mb-1.5">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] lg:text-sm text-slate-500 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              )
            })}
          </motion.div>
        </div>

        {/* Team Contact Modal (Exact Kanpur Design) */}
        <AnimatePresence>
          {showTeamModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={() => setShowTeamModal(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-red-100 text-left relative"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center font-bold">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        {isHindi ? "हमारी टीम से संपर्क करें" : "Talk to Our Team"}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">Direct dispatch & paperwork support</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowTeamModal(false)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 mb-6">
                  {/* Option 1: Direct Phone */}
                  <a
                    href={`tel:${cityHeroConfig.phoneTel}`}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-red-50/60 hover:bg-red-50 border border-red-100 text-slate-900 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#E31E24] text-white flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Direct Hotline</div>
                        <div className="text-sm font-black text-slate-900">{cityHeroConfig.phoneDisplay}</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#E31E24]">Call Now →</span>
                  </a>

                  {/* Option 2: WhatsApp Chat */}
                  <a
                    href={cityHeroConfig.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-red-50/40 border border-slate-200 hover:border-red-200 text-slate-900 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                        <MessageCircle className="w-4 h-4 text-[#E31E24]" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">WhatsApp Dispatch</div>
                        <div className="text-sm font-black text-slate-900">Chat with Auraiya Specialist</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-700">Open Chat →</span>
                  </a>

                  {/* Option 3: Facility Address */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#E31E24]" />
                      <span>Authorised RVSF Location</span>
                    </div>
                    <div className="font-semibold text-slate-800 leading-snug">
                      {cityHeroConfig.facilityLocation}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SVG Filter for Gooey Button Effect */}
        <svg xmlns="http://www.w3.org/2000/svg" version="1.1" style={{ display: "none" }}>
          <defs>
            <filter id="goo">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
              <feBlend in="SourceGraphic" in2="goo" />
            </filter>
          </defs>
        </svg>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: INTRO SECTION (Exact Kanpur Design)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        variants={sectionVariants}
        className="py-14 sm:py-20 bg-gradient-to-b from-white via-slate-50/40 to-white text-slate-900 border-b border-slate-100 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-50/50 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-slate-100/60 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Category Pill Tag with Pulsing Dot */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-xs font-black uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse" />
                <span>SCRAPPING IN AURAIYA</span>
              </div>

              {/* Main Headline */}
              <h2 className="text-2xl sm:text-3xl lg:text-[27px] xl:text-[31px] font-black text-slate-900 tracking-tight leading-[1.25]">
                {isHindi
                  ? "औरैया में अधिकृत वाहन स्क्रैपिंग"
                  : "Authorised Vehicle Scrapping in Auraiya"} <br className="hidden sm:inline" />
                <span className="text-[#E31E24]">
                  {isHindi
                    ? "— स्थानीय रूप से प्रबंधित, कानूनी रूप से संपन्न"
                    : "— Handled Locally, Done Legally"}
                </span>
              </h2>

              {/* Introduction Paragraphs */}
              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  {isHindi
                    ? "स्क्रैपसेंटर औरैया में सेवा प्रदान करने वाला एक अधिकृत RVSF है। यह जिले से वाहन एकत्र करता है और कानपुर स्थित अपनी सुविधा में उन्हें संसाधित करता है। औरैया में एक वाहन स्क्रैपिंग कंपनी के रूप में, यह व्यक्तियों और व्यवसायों को निजी वाहनों, ट्रकों, बसों और ई-रिक्शा को कवर करते हुए औरैया में अधिकृत स्क्रैपिंग में मदद करता है। एक RVSF एक पंजीकृत वाहन स्क्रैपिंग सुविधा है जो दिबियापुर और पाता के आसपास के औद्योगिक क्षेत्र के मालिकों की सेवा करते हुए जमा प्रमाणपत्र (CoD) जारी करती है।"
                    : "ScrapCentre is an authorised RVSF serving Auraiya. It collects vehicles from the district and processes them at its Kanpur facility. As a vehicle scrapping company in Auraiya, it helps individuals and businesses with authorised scrapping in Auraiya, covering private vehicles, trucks, buses and e-rickshaws. An RVSF is a registered vehicle scrapping facility that issues a Certificate of Deposit (CoD), serving owners across the industrial belt around Dibiyapur and Pata."}
                </p>
                <p>
                  {isHindi ? (
                    <>
                      एक ही सेवा के माध्यम से मूल्यांकन, मुफ्त डोरस्टेप पिकअप और आरसी रद्दीकरण सहायता प्राप्त करें। स्क्रैपसेंटर वाहन मालिकों को औरैया में सेवा प्रदान करने वाले सरकार द्वारा अधिकृत RVSF से जोड़ता है, जहां वाहनों को अधिकृत मार्ग से संसाधित किया जाता है। भारत में हमारी{" "}
                      <Link
                        href="/hi/vehicle-scrapping-services"
                        className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4"
                      >
                        वाहन स्क्रैपिंग सेवाएं
                      </Link>{" "}
                      देखें, या समर्पित{" "}
                      <Link
                        href="/hi/four-wheeler-scrapping-kanpur"
                        className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4"
                      >
                        चार पहिया स्क्रैपिंग
                      </Link>{" "}
                      और{" "}
                      <Link
                        href="/hi/two-wheeler-scrapping-kanpur"
                        className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4"
                      >
                        दोपहिया स्क्रैपिंग
                      </Link>{" "}
                      पेजों पर जाएं।
                    </>
                  ) : (
                    <>
                      Get valuation, free doorstep pickup and RC cancellation support through one service. ScrapCentre connects vehicle owners with a government authorized RVSF serving Auraiya, where vehicles are processed through the authorised route. Explore our{" "}
                      <Link
                        href="/vehicle-scrapping-services"
                        className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4"
                      >
                        vehicle scrapping services
                      </Link>{" "}
                      in India, or visit the dedicated{" "}
                      <Link
                        href="/four-wheeler-scrapping-kanpur"
                        className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4"
                      >
                        four-wheeler scrapping
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/two-wheeler-scrapping-kanpur"
                        className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4"
                      >
                        two-wheeler scrapping
                      </Link>{" "}
                      pages.
                    </>
                  )}
                </p>
              </div>

              {/* 3 Guidance Feature Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-[#E31E24]/50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-[#E31E24] flex items-center justify-center font-bold mb-2.5">
                    <Car className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 mb-1">
                    {isHindi ? "कार और बाइक स्क्रैपिंग" : "Car & Bike Scrapping"}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                    {isHindi
                      ? "निजी और वाणिज्यिक वाहनों के लिए यूपी-79 आरसी रद्दीकरण सहायता"
                      : "UP-79 RC cancellation & doorstep towing support"}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-[#E31E24]/50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-[#E31E24] flex items-center justify-center font-bold mb-2.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 mb-1">
                    {isHindi ? "दस्तावेज सहायता" : "RC & Paperwork"}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                    {isHindi
                      ? "यदि आरसी या बीमा गुम है तो भी पूर्ण कानूनी मार्गदर्शन"
                      : "Guidance even if RC or insurance is misplaced"}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-[#E31E24]/50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-[#E31E24] flex items-center justify-center font-bold mb-2.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 mb-1">
                    {isHindi ? "सरकारी जमा प्रमाणपत्र" : "Government CoD"}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                    {isHindi
                      ? "परिवहन पोर्टल द्वारा जारी आधिकारिक जमा प्रमाणपत्र (CoD)"
                      : "Official MoRTH Parivahan Certificate of Deposit"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Card: AURAIYA AT A GLANCE (Exact Command Center Design from Kanpur) */}
            <div className="lg:col-span-5 pt-2 lg:pt-0">
              <div className="bg-white border border-slate-200 rounded-3xl shadow-xl shadow-slate-200/60 overflow-hidden relative transition-all duration-300 hover:shadow-2xl hover:border-slate-300 text-left">
                {/* Sleek top brand accent line */}
                <div className="h-1.5 w-full bg-gradient-to-r from-[#E31E24] via-rose-500 to-[#E31E24]" />

                {/* Card Dark Header with live hub ping */}
                <div className="bg-slate-950 text-white p-5 sm:p-6 relative overflow-hidden text-left">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/15 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                      </span>
                      <span className="text-xs font-black uppercase tracking-[0.16em] text-white">
                        AURAIYA AT A GLANCE
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                      Live Hub
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-normal">
                    Authorised RVSF facility & fast local dispatch serving Auraiya
                  </p>
                </div>

                {/* 4 Details Rows divided by divide-y */}
                <div className="divide-y divide-slate-100 p-3 sm:p-4 text-left">
                  {/* VISIT US */}
                  <div className="p-3.5 hover:bg-slate-50/70 rounded-2xl transition-colors">
                    <div className="flex items-start gap-3.5">
                      <div className="w-9 h-9 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="mb-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            VISIT US • RVSF FACILITY
                          </span>
                        </div>
                        <div className="text-xs font-bold text-slate-900 leading-relaxed">
                          26-A & B, Block-E, Panki, Kalpi Road, Kanpur - 208020
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Serving Auraiya with free doorstep collection & towing
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DOORSTEP PICKUP */}
                  <div className="p-3.5 hover:bg-slate-50/70 rounded-2xl transition-colors">
                    <div className="flex items-start gap-3.5">
                      <div className="w-9 h-9 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center shrink-0 mt-0.5">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            DOORSTEP PICKUP
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            100% Free
                          </span>
                        </div>
                        <div className="text-xs font-bold text-slate-900 leading-snug">
                          Free doorstep towing & flatbed collection across all Auraiya areas
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          Pickup slot confirmed immediately on WhatsApp
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CALL OR WHATSAPP */}
                  <div className="p-3.5 hover:bg-slate-50/70 rounded-2xl transition-colors">
                    <div className="flex items-start gap-3.5">
                      <div className="w-9 h-9 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center shrink-0 mt-0.5">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                          CALL OR WHATSAPP
                        </div>
                        <div className="flex items-center gap-3">
                          <a
                            href="tel:+919839447733"
                            className="text-xs font-bold text-slate-900 hover:text-[#E31E24] transition-colors"
                          >
                            +91-9839447733
                          </a>
                          <span className="text-slate-300">|</span>
                          <a
                            href={cityHeroConfig.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-emerald-600 hover:underline"
                          >
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* OFFICIAL EMAIL */}
                  <div className="p-3.5 hover:bg-slate-50/70 rounded-2xl transition-colors">
                    <div className="flex items-start gap-3.5">
                      <div className="w-9 h-9 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center shrink-0 mt-0.5">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                          OFFICIAL EMAIL
                        </div>
                        <a
                          href="mailto:contact@scrapcentre.com"
                          className="text-xs font-bold text-slate-900 hover:text-[#E31E24] transition-colors block truncate"
                        >
                          contact@scrapcentre.com
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Quick Contact Action */}
                <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-100 text-left flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-black text-slate-900 leading-tight">Need Help in Auraiya?</div>
                    <div className="text-[11px] text-slate-500">Talk to our local RVSF specialist</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTeamModal(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#E31E24] hover:bg-[#c9181e] text-white text-xs font-black shadow-md shadow-red-500/20 transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                  >
                    Contact Team
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 3: VEHICLES WE SCRAP IN AURAIYA (Exact Kanpur Card Architecture)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={sectionVariants}
        className="py-14 sm:py-20 bg-slate-50/60 text-slate-900 border-b border-slate-100 relative"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Section Header */}
          <div className="text-left mb-8 sm:mb-12 max-w-6xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-xs font-black uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse" />
              <span>VEHICLES WE SCRAP IN AURAIYA</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[30px] xl:text-[34px] font-black text-slate-900 tracking-tight leading-[1.25] mb-3">
              <span className="block">Vehicle Categories We Accept for Authorised Scrapping in Auraiya</span>
              <span className="text-[#E31E24] block">— Every Vehicle Type, One Authorised RVSF</span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
              {isHindi
                ? "माल वाहक और यात्री वाहनों से लेकर कृषि और इलेक्ट्रिक वाहनों तक, स्क्रैपसेंटर मालिकों को मूल्यांकन, डोरस्टेप पिकअप और अधिकृत प्रसंस्करण की व्यवस्था करने में मदद करता है। कार और बाइक के मालिक नीचे अपने समर्पित सेवा पृष्ठ देख सकते हैं।"
                : "From goods carriers and passenger vehicles to agricultural and electric vehicles, ScrapCentre helps owners arrange valuation, doorstep pickup and authorised processing. Car and bike owners can find their dedicated service pages below."}
            </p>
          </div>

          {/* 3 x 3 Responsive Grid (Exact Kanpur Card Architecture) */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6"
          >
            {vehicleCategories.map((v) => {
              const IconComp = v.icon
              const isSpecial = v.id === "other"
              return (
                <motion.div
                  key={v.id}
                  variants={cardFadeIn}
                  className={`group relative bg-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 overflow-hidden ${
                    isSpecial
                      ? "border border-emerald-200/90 hover:border-emerald-500 shadow-xs hover:shadow-xl hover:shadow-emerald-500/10"
                      : "border border-slate-200/90 hover:border-[#E31E24] shadow-xs hover:shadow-xl hover:shadow-red-500/8"
                  }`}
                >
                  {/* Glowing Top Accent Line on Hover */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 transition-opacity duration-300 opacity-0 group-hover:opacity-100 ${
                      isSpecial
                        ? "bg-gradient-to-r from-transparent via-emerald-500 to-transparent"
                        : "bg-gradient-to-r from-transparent via-[#E31E24] to-transparent"
                    }`}
                  />

                  <div>
                    {/* Top Row: Icon + Badge + Number */}
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                          isSpecial
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:bg-[#25D366] group-hover:text-white group-hover:border-[#25D366] group-hover:shadow-md group-hover:shadow-emerald-500/25"
                            : "bg-slate-50 text-slate-800 border border-slate-200/80 group-hover:bg-[#E31E24] group-hover:text-white group-hover:border-[#E31E24] group-hover:shadow-md group-hover:shadow-red-500/25"
                        }`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border transition-colors ${
                            isSpecial
                              ? "bg-emerald-50/70 border-emerald-100 text-emerald-700 group-hover:bg-emerald-100"
                              : "bg-slate-50 border-slate-100 text-slate-500 group-hover:border-red-100 group-hover:bg-red-50 group-hover:text-[#E31E24]"
                          }`}
                        >
                          {v.badge}
                        </span>
                        <span className="text-slate-300 font-black text-sm select-none">
                          {v.num}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-[#E31E24] leading-snug mb-2 transition-colors">
                      {v.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed mb-6">
                      {v.desc}
                    </p>
                  </div>

                  {/* Bottom Action Link */}
                  {v.isExternal ? (
                    <a
                      href={v.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between w-full pt-3 border-t border-slate-100 text-xs font-bold text-emerald-600 group-hover:text-emerald-700 transition-colors"
                    >
                      <span>{v.linkText}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </a>
                  ) : (
                    <Link
                      href={v.href}
                      className="inline-flex items-center justify-between w-full pt-3 border-t border-slate-100 text-xs font-bold text-slate-700 group-hover:text-[#E31E24] transition-colors"
                    >
                      <span>{v.linkText}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  )}
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 4: 4-STEP SCRAPPING PROCESS (Exact Kanpur Design)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.12 }}
        variants={sectionVariants}
        className="py-12 sm:py-16 bg-white text-slate-900 border-b border-slate-100 relative"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Section Header */}
          <div className="text-left mb-8 sm:mb-10 max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-xs font-black uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse" />
              <span>PICKUP TO COD • 4 SIMPLE STEPS</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-slate-900 tracking-tight leading-[1.25] mb-3">
              Your Vehicle’s Journey from Pickup to Official Documentation <br className="hidden sm:inline" />
              <span className="text-[#E31E24]">— Vehicle Scrapping Process in Auraiya</span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
              {isHindi ? (
                <>
                  शुरुआत करने के लिए आपकी तरफ से कुछ विवरण पर्याप्त हैं। स्क्रैपसेंटर चार चरणों में संग्रह, आवश्यक औपचारिकताओं और अधिकृत प्रसंस्करण का समन्वय करता है। पूरी प्रक्रिया के लिए हमारी{" "}
                  <Link href="/hi/vehicle-scrapping-services" className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4">
                    वाहन स्क्रैपिंग गाइड
                  </Link>{" "}
                  देखें।
                </>
              ) : (
                <>
                  A few details from your side are enough to begin. ScrapCentre coordinates the collection, required formalities and authorised processing across four stages. Read our{" "}
                  <Link href="/vehicle-scrapping-services" className="text-[#E31E24] hover:underline font-bold decoration-red-300 underline-offset-4">
                    vehicle scrapping guide
                  </Link>{" "}
                  for the complete process.
                </>
              )}
            </p>
          </div>

          {/* 4 Compact Cards Grid (Exact Kanpur Design) */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-4.5"
          >
            {processSteps.map((step, idx) => {
              const Icon = step.icon
              return (
                <motion.div
                  key={idx}
                  variants={cardFadeIn}
                  className="group relative bg-white border border-slate-200/80 hover:border-[#E31E24] rounded-2xl p-4 sm:p-4.5 lg:p-5 flex flex-col justify-between shadow-xs hover:shadow-xl hover:shadow-red-500/8 transition-all duration-300 hover:-translate-y-1.5 overflow-hidden"
                >
                  {/* Glowing Top Accent Line on Hover */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E31E24] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div>
                    {/* Top Row: Red Number & Modern Icon */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xl sm:text-2xl font-black text-[#E31E24] tracking-tight">
                        {step.num}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-700 flex items-center justify-center group-hover:bg-[#E31E24] group-hover:text-white group-hover:border-[#E31E24] group-hover:shadow-md group-hover:shadow-red-500/20 transition-all duration-300">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Step Stage Badge */}
                    <div className="inline-block px-2 py-0.5 rounded-md bg-red-50/80 border border-red-100 text-[#E31E24] text-[9.5px] font-black uppercase tracking-wider mb-2.5">
                      {step.badge}
                    </div>

                    {/* Card Title */}
                    <h3 className="text-sm sm:text-[15px] font-black text-slate-900 group-hover:text-[#E31E24] leading-snug mb-2 transition-colors">
                      {step.title}
                    </h3>

                    {/* Card Description */}
                    <p className="text-slate-500 text-xs leading-relaxed mb-4">
                      {isHindi ? step.descHi : step.desc}
                    </p>
                  </div>

                  {/* Footer Row */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400 group-hover:text-[#E31E24] transition-colors">
                    <span>{step.footerStep}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#E31E24] group-hover:translate-x-1 transition-all" />
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 5: DOCUMENTS & RC CANCELLATION (Exact Kanpur Design)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionVariants}
        className="py-14 sm:py-20 bg-slate-50/60 text-slate-900 border-b border-slate-100 relative"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="text-left mb-8 sm:mb-12 max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-xs font-black uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse" />
              <span>PAPERWORK & COMPLIANCE</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-slate-900 tracking-tight leading-[1.25] mb-3">
              Documents & RC Cancellation for Scrapping in Auraiya <br className="hidden sm:inline" />
              <span className="text-[#E31E24]">— What to Keep Ready</span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
              {isHindi
                ? "अपना वाहन सौंपने से पहले इसके बुनियादी स्वामित्व कागजात तैयार रखें। स्क्रैपसेंटर औरैया में वाहन स्क्रैपिंग दस्तावेजों और वाहन पंजीकरण रद्दीकरण में सहायता करता है।"
                : "Before handing over your vehicle, keep its basic ownership papers handy. ScrapCentre assists with vehicle scrapping documents and vehicle registration cancellation in Auraiya."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Left 3 Cards */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              {/* Card 1: Car or bike? */}
              <div className="group relative bg-white border border-slate-200/80 hover:border-[#E31E24] rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-xl hover:shadow-red-500/8 transition-all duration-300 hover:-translate-y-1 flex items-start gap-4 overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E31E24] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 group-hover:bg-[#E31E24] group-hover:text-white group-hover:border-[#E31E24] flex items-center justify-center shrink-0 transition-all duration-300">
                  <Car className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-1.5">
                    Car or bike?
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {isHindi ? (
                      <>
                        वाहन-विशिष्ट कागजी कार्रवाई मार्गदर्शन के लिए,{" "}
                        <Link href="/hi/four-wheeler-scrapping-kanpur" className="text-[#E31E24] font-bold underline decoration-red-300 underline-offset-4">
                          चार पहिया
                        </Link>{" "}
                        या{" "}
                        <Link href="/hi/two-wheeler-scrapping-kanpur" className="text-[#E31E24] font-bold underline decoration-red-300 underline-offset-4">
                          दोपहिया
                        </Link>{" "}
                        स्क्रैपिंग के समर्पित पेजों पर जाएं।
                      </>
                    ) : (
                      <>
                        For vehicle-specific paperwork guidance, visit the dedicated pages for{" "}
                        <Link href="/four-wheeler-scrapping-kanpur" className="text-[#E31E24] font-bold underline decoration-red-300 underline-offset-4">
                          four-wheeler
                        </Link>{" "}
                        or{" "}
                        <Link href="/two-wheeler-scrapping-kanpur" className="text-[#E31E24] font-bold underline decoration-red-300 underline-offset-4">
                          two-wheeler
                        </Link>{" "}
                        scrapping.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Card 2: RC or insurance missing? */}
              <div className="group relative bg-white border border-slate-200/80 hover:border-[#E31E24] rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-xl hover:shadow-red-500/8 transition-all duration-300 hover:-translate-y-1 flex items-start gap-4 overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E31E24] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 group-hover:bg-[#E31E24] group-hover:text-white group-hover:border-[#E31E24] flex items-center justify-center shrink-0 transition-all duration-300">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-1.5">
                    RC or insurance missing?
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {isHindi
                      ? "गायब कागजी कार्रवाई आपको पूछताछ करने से नहीं रोकती। औरैया में वाहन स्क्रैपिंग आरसी के बारे में हमसे संपर्क करें; टीम आपकी वाहन श्रेणी और स्वामित्व स्थिति की समीक्षा करके बताएगी कि किन अतिरिक्त दस्तावेजों की आवश्यकता हो सकती है।"
                      : "Missing paperwork need not stop you from making an enquiry. Contact us about vehicle scrapping RC in Auraiya; the team will review your vehicle category and ownership status to explain what additional documents may be required."}
                  </p>
                </div>
              </div>

              {/* Card 3: Need the full checklist? */}
              <div className="group relative bg-white border border-slate-200/80 hover:border-[#E31E24] rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-xl hover:shadow-red-500/8 transition-all duration-300 hover:-translate-y-1 flex items-start gap-4 overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E31E24] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 group-hover:bg-[#E31E24] group-hover:text-white group-hover:border-[#E31E24] flex items-center justify-center shrink-0 transition-all duration-300">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-1.5">
                    {isHindi ? "पूरी चेकलिस्ट चाहिए?" : "Need the full checklist?"}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {isHindi ? (
                      <>
                        आपको आवश्यक कागजी कार्रवाई के स्पष्ट विवरण के लिए हमारी{" "}
                        <Link
                          href="/hi/vehicle-scrapping-services"
                          className="text-[#E31E24] font-bold underline decoration-red-300 underline-offset-4 hover:text-red-700"
                        >
                          वाहन स्क्रैपिंग दस्तावेज चेकलिस्ट
                        </Link>{" "}
                        देखें।
                      </>
                    ) : (
                      <>
                        Explore our{" "}
                        <Link
                          href="/vehicle-scrapping-services"
                          className="text-[#E31E24] font-bold underline decoration-red-300 underline-offset-4 hover:text-red-700"
                        >
                          vehicle scrapping documents checklist
                        </Link>{" "}
                        for a clear breakdown of the paperwork you need to keep ready.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Card: Dark Checklist Card (Exact Kanpur Design) */}
            <div className="lg:col-span-5">
              <div className="bg-slate-950 border border-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between h-full">
                <div className="h-1.5 w-full absolute top-0 left-0 bg-gradient-to-r from-[#E31E24] via-rose-500 to-[#E31E24]" />
                <div className="absolute top-0 right-0 w-36 h-36 bg-red-600/15 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#E31E24] text-white text-[10px] font-black uppercase tracking-wider">
                      CHECKLIST
                    </span>
                    <span className="text-xs font-bold text-slate-400">RVSF Auraiya</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-white mb-6 tracking-tight">
                    Basic documents to keep ready
                  </h3>

                  <ul className="space-y-3.5 mb-8 text-left">
                    {[
                      "Registration Certificate (RC)",
                      "ID proof of the registered owner",
                      "Insurance copy and PUC certificate, if available",
                      "Financier NOC, if the vehicle is hypothecated",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/40">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                        <span className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="https://wa.me/919839447733?text=Hello%20ScrapCentre,%20please%20send%20me%20the%20vehicle%20scrapping%20documents%20checklist%20for%20Auraiya."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs sm:text-sm py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all w-full"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Get the Checklist on WhatsApp</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 6: VALUATION FACTORS (Exact Kanpur Table Design)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionVariants}
        className="py-14 sm:py-20 bg-white text-slate-900 border-b border-slate-100 relative"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="text-left mb-8 sm:mb-12 max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-xs font-black uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse" />
              <span>TRANSPARENT VALUATION</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-slate-900 tracking-tight leading-[1.25] mb-3">
              What Determines the Scrap Value of Your Vehicle in Auraiya? <br className="hidden sm:inline" />
              <span className="text-[#E31E24]">— Six Factors, Explained</span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
              {isHindi
                ? "दी जाने वाली राशि मूल्यांकन किए जा रहे वाहन पर निर्भर करती है, न कि केवल उसकी श्रेणी पर। ये छह कारक औरैया में वाहन स्क्रैपिंग मूल्यांकन और इसके अंतिम वाहन स्क्रैप मूल्य को तय करते हैं। जानना चाहते हैं कि आपका वाहन कितने का हो सकता है? बिना किसी दायित्व के स्क्रैपसेंटर से औरैया में मुफ्त वाहन मूल्यांकन का अनुरोध करें।"
                : "The amount offered depends on the vehicle being assessed, not just its category. These six factors shape the vehicle scrapping valuation in Auraiya and its final vehicle scrap price in Auraiya. Want to know what your vehicle may be worth? Request a free vehicle valuation in Auraiya from ScrapCentre, with no obligation to proceed."}
            </p>
          </div>

          {/* Responsive Valuation Factors Table (Exact Kanpur Table) */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden mb-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200/80 text-slate-700 font-black text-[10px] sm:text-xs uppercase tracking-wider">
                    <th className="py-3 px-3 sm:py-4 sm:px-6 w-[28%] sm:w-[25%]">
                      {isHindi ? "मूल्यांकन कारक" : "VALUATION FACTOR"}
                    </th>
                    <th className="py-3 px-2.5 sm:py-4 sm:px-6 w-[34%] sm:w-[35%]">
                      {isHindi ? "हम क्या जांचते हैं" : "WHAT WE CHECK"}
                    </th>
                    <th className="py-3 px-2.5 sm:py-4 sm:px-6 w-[38%] sm:w-[40%]">
                      {isHindi ? "क्या विचार किया जाता है" : "WHAT IS CONSIDERED"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {valueFactors.map((row, idx) => {
                    const Icon = row.icon
                    return (
                      <tr key={idx} className="hover:bg-red-50/30 transition-colors group">
                        <td className="py-3 px-3 sm:py-4 sm:px-6 font-bold text-slate-900 align-top sm:align-middle">
                          <div className="flex items-center gap-0 sm:gap-3">
                            <div className="hidden sm:flex w-8 h-8 rounded-lg bg-red-50 text-[#E31E24] group-hover:bg-[#E31E24] group-hover:text-white transition-colors items-center justify-center shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="text-xs sm:text-sm font-black text-slate-900 leading-tight sm:leading-normal">
                              {isHindi ? row.factorHi : row.factor}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-2.5 sm:py-4 sm:px-6 text-slate-600 text-[11px] sm:text-[13px] leading-snug sm:leading-relaxed align-top sm:align-middle">
                          {isHindi ? row.whatWeCheckHi : row.whatWeCheck}
                        </td>
                        <td className="py-3 px-2.5 sm:py-4 sm:px-6 text-slate-600 text-[11px] sm:text-[13px] leading-snug sm:leading-relaxed font-medium align-top sm:align-middle">
                          {isHindi ? row.howItAffectsHi : row.howItAffects}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-500 text-xs text-left">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Note: Scrapping benefits and incentives are subject to prevailing RVSF policies and vehicle category.</span>
          </div>
        </div>
      </motion.section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 7: SERVICE AREAS ACROSS AURAIYA (Exact Kanpur Design)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionVariants}
        className="py-14 sm:py-20 bg-slate-50/60 text-slate-900 border-b border-slate-100 relative"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Localities */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-xs font-black uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse" />
                <span>WHERE WE OPERATE • AURAIYA HUBS</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-slate-900 tracking-tight leading-[1.25]">
                Vehicle Scrapping Across Auraiya <br className="hidden sm:inline" />
                <span className="text-[#E31E24]">— Dibiyapur, Bidhuna, Achhalda, Ajitmal & More</span>
              </h2>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {isHindi ? (
                  <>
                    स्क्रैपसेंटर पूरे औरैया में डोरस्टेप पिकअप की व्यवस्था करता है, जिसमें दिबियापुर, औरैया और बिधूना, औरैया में वाहन स्क्रैपिंग सेवाएं शामिल हैं। कवरेज के लिए नीचे सूचीबद्ध इलाकों की जांच करें। यदि आपका क्षेत्र उल्लेखित नहीं है, तो उपलब्धता की पुष्टि करने के लिए हमें{" "}
                    <a
                      href="https://wa.me/919839447733?text=Hello%20ScrapCentre,%20I%20want%20to%20check%20vehicle%20pickup%20availability%20in%20my%20area%20in%20Auraiya."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#E31E24] hover:underline font-bold"
                    >
                      व्हाट्सएप
                    </a>{" "}
                    पर संदेश भेजें।
                  </>
                ) : (
                  <>
                    ScrapCentre arranges doorstep pickup across Auraiya, including vehicle scrapping services in Dibiyapur, Auraiya and Bidhuna, Auraiya. Check the localities listed below for coverage. If your area isn't mentioned, send us a{" "}
                    <a
                      href="https://wa.me/919839447733?text=Hello%20ScrapCentre,%20I%20want%20to%20check%20vehicle%20pickup%20availability%20in%20my%20area%20in%20Auraiya."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#E31E24] hover:underline font-bold"
                    >
                      WhatsApp
                    </a>{" "}
                    message to confirm availability.
                  </>
                )}
              </p>

              <div>
                <div className="text-slate-500 text-[11px] font-black uppercase tracking-wider flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-[#E31E24]"></span>
                  <span>12 ACTIVE AURAIYA PICKUP ZONES</span>
                </div>

                <div className="flex flex-wrap gap-2 sm:gap-2.5">
                  {auraiyaAreas.map((area, idx) => (
                    <span
                      key={idx}
                      className="bg-white border border-slate-200/90 hover:border-[#E31E24] hover:text-[#E31E24] text-slate-800 text-xs font-bold px-3.5 py-1.5 rounded-full inline-flex items-center gap-2 shadow-xs transition-all cursor-default"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E31E24]/60"></span>
                      <span>{area}</span>
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-slate-500 text-xs pt-1">
                Outside Auraiya? See all service areas on our{" "}
                <Link
                  href="/vehicle-scrapping-services"
                  className="text-[#E31E24] font-bold underline decoration-red-300 underline-offset-4 hover:text-red-700"
                >
                  vehicle scrapping services
                </Link>{" "}
                page.
              </p>
            </div>

            {/* Right Facility Card: Serving Auraiya from Authorised RVSF */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/50 p-6 sm:p-7 text-left relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-slate-300">
                <div className="h-1.5 w-full absolute top-0 left-0 bg-gradient-to-r from-[#E31E24] via-rose-500 to-[#E31E24]" />

                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2 text-base sm:text-lg font-black text-slate-900">
                    <div className="w-8 h-8 rounded-lg bg-red-50 text-[#E31E24] flex items-center justify-center">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span>Serving Auraiya Vehicle Owners</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                    Open Mon - Sat
                  </span>
                </div>

                <div className="divide-y divide-slate-100 space-y-3.5">
                  <div className="pt-2">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      FACILITY ADDRESS
                    </div>
                    <div className="text-xs sm:text-[13px] font-bold text-slate-800 leading-snug">
                      26-A & B, Block-E, Panki, Kalpi Road, Kanpur - 208020
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Serving Auraiya with free doorstep collection & towing
                    </div>
                  </div>

                  <div className="pt-3.5">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      DIRECT CALL / WHATSAPP
                    </div>
                    <a
                      href="tel:+919839447733"
                      className="text-xs sm:text-sm font-black text-slate-900 hover:text-[#E31E24] transition-colors block"
                    >
                      +91-9839447733
                    </a>
                  </div>

                  <div className="pt-3.5">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      OFFICIAL EMAIL
                    </div>
                    <a
                      href="mailto:contact@scrapcentre.com"
                      className="text-xs sm:text-[13px] font-bold text-slate-800 hover:text-[#E31E24] transition-colors block"
                    >
                      contact@scrapcentre.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 8: AURAIYA FAQS (Exact Kanpur Accordion & Help Card)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionVariants}
        className="py-14 sm:py-20 bg-white text-slate-900 border-b border-slate-100 relative overflow-hidden"
      >
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-red-50/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-slate-50 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          <div className="text-left mb-8 sm:mb-12 max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-xs font-black uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-[#E31E24] animate-pulse" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-slate-900 tracking-tight leading-[1.25] mb-3">
              Auraiya Vehicle Scrapping <br className="hidden sm:inline" />
              <span className="text-[#E31E24]">— Questions Owners Ask</span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {isHindi
                ? "त्वरित, स्थानीय उत्तर। भारत में स्क्रैपिंग नियमों के सामान्य प्रश्नों के लिए मुख्य अक्सर पूछे जाने वाले प्रश्न देखें।"
                : "Quick, local answers. For general questions about scrapping rules in India, see our main FAQ."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left FAQs Accordion (Single-Open by Default) */}
            <div className="lg:col-span-8 space-y-3">
              {faqItems.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl transition-all duration-300 relative overflow-hidden bg-white ${
                      isOpen
                        ? "border border-[#E31E24] shadow-lg shadow-red-500/8 ring-1 ring-[#E31E24]/20"
                        : "border border-slate-200/80 shadow-xs hover:border-[#E31E24]/50 hover:shadow-md"
                    }`}
                  >
                    {/* Glowing Top Line Accent for Open FAQ */}
                    <div
                      className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E31E24] to-transparent transition-opacity duration-300 ${
                        isOpen ? "opacity-100" : "opacity-0"
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-3 sm:gap-3.5">
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs sm:text-sm font-black shrink-0 transition-all duration-300 ${
                            isOpen
                              ? "bg-[#E31E24] text-white shadow-md shadow-red-500/30 scale-105"
                              : "bg-red-50 text-[#E31E24] group-hover:bg-[#E31E24] group-hover:text-white"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className={`text-sm sm:text-[15px] font-bold leading-snug transition-colors duration-200 ${
                            isOpen ? "text-[#E31E24] font-black" : "text-slate-900 group-hover:text-[#E31E24]"
                          }`}
                        >
                          {isHindi ? faq.qHi : faq.q}
                        </span>
                      </div>

                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isOpen
                            ? "bg-red-50 text-[#E31E24] rotate-180"
                            : "bg-slate-100 text-slate-500 group-hover:bg-red-50 group-hover:text-[#E31E24]"
                        }`}
                      >
                        <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0">
                            <div className="pt-3.5 border-t border-slate-100 text-slate-600 text-xs sm:text-sm leading-relaxed text-left pl-0 sm:pl-11 font-normal">
                              {isHindi ? faq.aHi : faq.a}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>

            {/* Right Help Card: Still Have Questions? */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-200/50 text-center relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
                <div className="h-1.5 w-full absolute top-0 left-0 bg-gradient-to-r from-[#E31E24] via-rose-500 to-[#E31E24]" />
                <div className="absolute top-0 right-0 w-36 h-36 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />

                {/* Support Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[11px] font-bold mb-5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>Live Auraiya Support</span>
                </div>

                <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#E31E24] flex items-center justify-center mx-auto mb-4 shadow-xs">
                  <Headphones className="w-7 h-7" />
                </div>

                <h3 className="text-lg font-black text-slate-900 mb-1.5">
                  Still Have Questions?
                </h3>

                <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed mb-6">
                  Our Auraiya team is happy to help. Call or WhatsApp us anytime for instant guidance.
                </p>

                <div className="space-y-2.5">
                  <a
                    href="tel:+919839447733"
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#E31E24] hover:bg-[#c9181e] text-white text-xs sm:text-sm font-bold py-3.5 px-4 rounded-xl shadow-md shadow-red-500/20 active:scale-95 transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call +91-9839447733</span>
                  </a>

                  <a
                    href={cityHeroConfig.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold py-3.5 px-4 rounded-xl shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Us</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 9: BOTTOM RED CTA BANNER (Exact Kanpur Design)
      ───────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionVariants}
        className="py-12 sm:py-16 bg-white text-slate-900"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="bg-[#E31E24] text-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              {/* Left Details */}
              <div className="lg:col-span-7 space-y-4 text-left">
                {/* Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                  <span>✦ FAST & FREE VALUATION</span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                  Give Your Unused Vehicle a Proper Send-Off
                </h2>

                {/* Final CTA Supporting Text */}
                <div className="space-y-1 text-white/90 text-sm sm:text-base leading-relaxed max-w-xl">
                  <p className="font-bold text-white">
                    {isHindi ? "औरैया में अपने पुराने वाहन को स्क्रैप करने के लिए तैयार हैं?" : "Ready to scrap your old vehicle in Auraiya?"}
                  </p>
                  <p>
                    {isHindi
                      ? "मुफ्त वाहन मूल्यांकन और मुफ्त डोरस्टेप पिकअप से शुरुआत करें। स्क्रैपसेंटर अधिकृत RVSF प्रसंस्करण की व्यवस्था करता है और स्क्रैपिंग पूरी होने के बाद आपका जमा प्रमाणपत्र प्रदान करता है।"
                      : "Start with a free vehicle valuation and free doorstep pickup. ScrapCentre arranges authorised RVSF processing and provides your Certificate of Deposit once scrapping is complete."}
                  </p>
                </div>

                {/* 3 Badges */}
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <div className="bg-black/25 border border-white/10 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 text-white">
                    <ShieldCheck className="w-3.5 h-3.5 text-white" />
                    <span>Authorised RVSF process</span>
                  </div>
                  <div className="bg-black/25 border border-white/10 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 text-white">
                    <Truck className="w-3.5 h-3.5 text-white" />
                    <span>Free doorstep pickup</span>
                  </div>
                  <div className="bg-black/25 border border-white/10 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 text-white">
                    <IndianRupee className="w-3.5 h-3.5 text-white" />
                    <span>Instant payment</span>
                  </div>
                </div>
              </div>

              {/* Right Quick Valuation Box */}
              <div className="lg:col-span-5">
                <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-[#E31E24] text-[10px] font-black uppercase tracking-wider mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E31E24] animate-pulse" />
                    <span>INSTANT CALCULATION</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mb-2 tracking-tight">
                    Get Your Free Vehicle Valuation
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6">
                    Calculate your vehicle scrap value in just 60 seconds with our official Auraiya valuation tool.
                  </p>

                  <div className="space-y-3">
                    <Link
                      href="/know-your-valuation"
                      className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#E31E24] hover:bg-[#C5161C] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-500/25 transition-all active:scale-95 text-center"
                    >
                      <span>Get Free Valuation</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <a
                      href={cityHeroConfig.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs sm:text-sm rounded-xl transition-all active:scale-95 text-center"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      <span>Inquire on WhatsApp</span>
                    </a>
                  </div>

                  <p className="text-center text-[11px] text-slate-400 font-medium mt-4">
                    ✓ 100% Free · No obligation · Pickup confirmed on WhatsApp
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  )
}
