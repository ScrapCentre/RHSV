"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronRight, ShieldCheck, Zap, Award, Smartphone, Car, ArrowRight, Percent, FileCheck, MessageSquare, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { Plus_Jakarta_Sans } from "next/font/google"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { lookupVehicle } from "@/app/actions"
import ChatContainer from "@/components/admin/ChatContainer"
import { useTranslations } from "next-intl"



const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ["latin"],
})

const normalizeFuelType = (fuel?: string): string => {
    if (!fuel) return "";
    const cleanFuel = fuel.trim().toUpperCase();
    const fuels: string[] = [];
    if (cleanFuel.includes("PETROL")) fuels.push("Petrol");
    if (cleanFuel.includes("DIESEL")) fuels.push("Diesel");
    if (cleanFuel.includes("CNG") || cleanFuel.includes("LPG")) fuels.push("CNG");
    if (cleanFuel.includes("ELECTRIC") || cleanFuel.includes("EV")) fuels.push("Electric");
    if (cleanFuel.includes("HYBRID")) fuels.push("Hybrid");
    
    if (fuels.length > 0) return fuels.join(", ");
    return fuel.charAt(0).toUpperCase() + fuel.slice(1).toLowerCase();
};

const getStatusBadge = (status: string) => {
    switch (status) {
        case "pending":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-yellow-50 text-yellow-600 border border-yellow-100">
                    Pending
                </span>
            )
        case "reviewing":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 animate-pulse">
                    Reviewing
                </span>
            )
        case "reviewed":
        case "contacted":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-100">
                    Reviewed
                </span>
            )
        case "approved":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">
                    Approved
                </span>
            )
        case "pickup_scheduled":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-purple-50 text-purple-600 border border-purple-100">
                    Scheduled
                </span>
            )
        case "reached_collection_centre":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-orange-50 text-orange-600 border border-orange-100">
                    Reached CC
                </span>
            )
        case "car_scrapped":
        case "completed":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-green-50 text-green-600 border border-green-100">
                    Scrapped
                </span>
            )
        case "rejected":
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-red-50 text-red-600 border border-red-100">
                    Rejected
                </span>
            )
        default:
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-50 text-slate-600 border border-slate-100">
                    {status}
                </span>
            )
    }
}

export default function HomexHero() {
    const t = useTranslations("HomePage")
    const [vehicleNumber, setVehicleNumber] = useState("")
    const router = useRouter()

    const [isFetching, setIsFetching] = useState(false)
    const [isRed, setIsRed] = useState(false)

    const { data: session, status } = useSession()
    const [latestLead, setLatestLead] = useState<any>(null)
    const [loadingLead, setLoadingLead] = useState(true)
    const [showLeadCard, setShowLeadCard] = useState(true)
    const [showChatModal, setShowChatModal] = useState(false)
    const isLeadVisible = !!(status === "authenticated" && latestLead && showLeadCard)

    useEffect(() => {
        if (showChatModal) {
            document.body.style.overflow = "hidden"
        } else {
            document.body.style.overflow = "unset"
        }
        return () => {
            document.body.style.overflow = "unset"
        }
    }, [showChatModal])

    const fetchLatestLead = async () => {
        try {
            setLoadingLead(true)
            const res = await fetch("/api/user/latest-lead")
            if (res.ok) {
                const data = await res.json()
                if (data.authenticated && data.lead) {
                    setLatestLead(data.lead)
                    setShowLeadCard(true)
                } else {
                    setLatestLead(null)
                }
            }
        } catch (error) {
            console.error("Error fetching latest lead:", error)
        } finally {
            setLoadingLead(false)
        }
    }

    useEffect(() => {
        if (status === "authenticated") {
            fetchLatestLead()
        } else if (status === "unauthenticated") {
            setLatestLead(null)
            setLoadingLead(false)
        }
    }, [status])

    useEffect(() => {
        const interval = setInterval(() => {
            setIsRed(prev => !prev)
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    const handleFetchData = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!vehicleNumber || vehicleNumber.trim().length < 4) return
        
        setIsFetching(true)
        
        try {
            const rawData = await lookupVehicle(vehicleNumber);
            if (rawData.error) throw new Error(rawData.error);
            const data = rawData?.data?.client_id ? rawData.data : rawData;
            const addressString = data.present_address || data.permanent_address || "";
            const pincodeMatch = addressString.match(/\b\d{6}\b/);
            const pincode = pincodeMatch ? pincodeMatch[0] : "";
            
            const vehicleInfo = {
                regNo: vehicleNumber,
                brand: data.maker_description || data.maker_name || data.maker || data.rc_maker || "",
                model: data.model_description || data.model_name || data.maker_model || data.model || data.rc_model || data.rc_model_name || "",
                year: data.registration_date ? data.registration_date.split('-')[0] : data.manufacturing_year || "",
                weight: data.vehicle_weight || data.unladen_weight || "",
                fuel: normalizeFuelType(data.fuel_type),
                ownerName: data.owner_name || data.owner || "",
                address: addressString,
                pincode: pincode
            };

            // Dispatch event to wizard with fetched data
            window.dispatchEvent(new CustomEvent('hero-vehicle-data', { detail: vehicleInfo }));
            
            // Smooth scroll to valuation wizard card
            const servicesEl = document.getElementById('valuation-card');
            if (servicesEl) {
                servicesEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        } catch (err: any) {
            // On error, still scroll down but with just the reg number
            window.dispatchEvent(new CustomEvent('hero-vehicle-data', { detail: {
                regNo: vehicleNumber,
                brand: "", model: "", year: "", weight: "", fuel: "", ownerName: "", address: "", pincode: ""
            }}));
            const servicesEl = document.getElementById('valuation-card');
            if (servicesEl) {
                servicesEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        } finally {
            setIsFetching(false)
        }
    }

    const features = [
        { text: t("benefits.discount"), icon: Percent },
        { text: t("benefits.cod"),      icon: FileCheck },
        { text: t("benefits.oem"),      icon: ShieldCheck },
        { text: t("benefits.buying"),   icon: Car },
        { text: t("benefits.ev"),       icon: Zap },
    ]

    return (
        <div className={`relative w-full overflow-x-hidden flex flex-col justify-between ${isLeadVisible ? "min-h-[80vh] lg:min-h-[85vh]" : "min-h-screen"}`}>
            {/* SVG Gooey Filter */}
            <svg className="absolute" style={{ width: 0, height: 0 }}>
                <defs>
                    <filter id="goo-hero">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
                        <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
                        <feBlend in="SourceGraphic" in2="goo" />
                    </filter>
                </defs>
            </svg>
            {/* Full Screen Background Image */}
            <div className="absolute inset-0 z-0 bg-white">
                {/* Mobile BG */}
                <img 
                    src="/mobileres.png" 
                    alt="Scrapping Facility Background Mobile" 
                    className="w-full h-full object-cover md:hidden pointer-events-none"
                />
                {/* Desktop BG */}
                <img 
                    src="/herobg.png" 
                    alt="Scrapping Facility Background" 
                    className="w-full h-full object-cover hidden md:block pointer-events-none"
                />
            </div>

            <div className={`relative z-20 container mx-auto px-4 sm:px-6 lg:px-12 xl:pl-24 flex-1 flex flex-col items-center lg:items-start justify-center ${isLeadVisible ? "pt-32 sm:pt-28 pb-4 lg:pt-24 lg:pb-0" : "pt-28 sm:pt-24 pb-8 lg:pt-20 lg:pb-0"}`}>
                {/* Content Area - Aligned to Left */}
                <div className="max-w-4xl lg:text-left text-center">
                    <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-[2.75rem] xs:text-[3rem] sm:text-5xl md:text-6xl lg:text-[3.5rem] xl:text-[4rem] 2xl:text-[5rem] font-bebas font-bold text-[#1A1A1A] leading-[0.95] mb-3 xl:mb-4 tracking-[0.03em] uppercase"
                    >
                        <span className="text-[#E31E24]">India&apos;s</span> largest <br />
                        capacity <span className="relative inline-block">
                            <span className="text-[#E31E24]">RVSF</span>
                            <motion.div 
                                className="absolute -bottom-1 left-0 h-1 md:h-1.5 bg-[#E31E24] rounded-full"
                                animate={{ 
                                    width: ["0%", "100%", "0%"] 
                                }}
                                transition={{ 
                                    duration: 3, 
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                            />
                        </span>
                    </motion.h1>

                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="text-sm sm:text-base font-light text-slate-500 tracking-wide mb-3"
                    >
                        {t("hero.subtitle")}
                    </motion.div>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="text-slate-600 text-sm sm:text-base font-medium mb-4 xl:mb-6 max-w-lg lg:mx-0 mx-auto"
                    >
                        {t("hero.description")}
                    </motion.p>

                    {/* Main Input Card / Lead Status Card */}
                    {status === "authenticated" && latestLead && showLeadCard ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.6 }}
                            className={`${plusJakartaSans.className} w-full ${latestLead.chatThreadId ? "max-w-3xl" : "max-w-[26rem]"} px-2 sm:px-0`}
                        >
                            <div className="bg-white/95 rounded-2xl border border-[#E31E24]/20 shadow-[0_15px_45px_rgba(0,0,0,0.06)] hover:border-[#E31E24]/40 hover:shadow-[0_20px_50px_rgba(227,30,36,0.08)] transition-all duration-300 relative overflow-hidden p-2.5 sm:p-3.5">
                                {/* Decorative subtle background gradient */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-[#E31E24]/5 rounded-full blur-3xl pointer-events-none" />
                                {latestLead.chatThreadId && (
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
                                )}

                                <div className="flex flex-col md:flex-row items-stretch gap-4 md:gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100/90">
                                    {/* Left Side: Lead Details */}
                                    <div className="flex-[1.1] flex flex-col justify-between space-y-3 pb-3 md:pb-0">
                                        <div className="space-y-2.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[8px] sm:text-[9px] font-black text-[#E31E24] uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded border border-red-100/50">
                                                    {t("leadCard.latestLeadStatus")}
                                                </span>
                                                <div className="shrink-0">
                                                    {getStatusBadge(latestLead.status)}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <Car className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                                                <h3 className="font-extrabold text-slate-800 text-xs sm:text-sm">
                                                    {latestLead.brand || latestLead.model ? `${latestLead.brand} ${latestLead.model}` : t("leadCard.vehicleRequest")}
                                                </h3>
                                                {latestLead.regNo && (
                                                    <span className="text-[8px] sm:text-[9px] text-slate-400 font-mono tracking-wider uppercase bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5">
                                                        {latestLead.regNo}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Message: Know the exact value of your vehicle */}
                                            <div className="py-1.5 px-2.5 bg-red-50/40 rounded-lg border border-red-100/25">
                                                <p className="text-[9px] sm:text-[10px] text-slate-600 font-semibold flex items-center gap-1.5">
                                                    <span className="w-1 h-1 rounded-full bg-[#E31E24] animate-ping shrink-0" />
                                                    {t("leadCard.knowExactValue")}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Actions Bar */}
                                        <div className="flex gap-2 pt-0.5">
                                            {latestLead.ekycStatus === 'verified' || latestLead.ekycStatus === 'submitted' || latestLead.ekycStatus === 'reviewing' ? (
                                                <Link
                                                    href={`/profile?leadId=${latestLead.id}`}
                                                    className="c-button--gooey flex-1 bg-[#E31E24] hover:bg-red-700 text-white font-bold text-[10px] sm:text-[11px] py-1.5 rounded-lg text-center flex items-center justify-center gap-1 transition-all active:scale-[0.98] shadow-sm relative overflow-hidden"
                                                    style={{ filter: 'none' }}
                                                >
                                                    <span className="relative z-10 flex items-center justify-center gap-1">
                                                        {t("leadCard.checkLeadStatus")} <ChevronRight className="w-3 h-3" />
                                                    </span>
                                                    <div className="c-button__blobs" style={{ filter: 'url(#goo-hero)' }}>
                                                        <div /><div /><div />
                                                    </div>
                                                </Link>
                                            ) : (
                                                <Link
                                                    href="/ekyc"
                                                    onClick={() => {
                                                        localStorage.setItem("kycValuationId", latestLead.id)
                                                        localStorage.setItem("kycSource", latestLead.type)
                                                    }}
                                                    className="c-button--gooey flex-1 bg-[#E31E24] hover:bg-red-700 text-white font-bold text-[10px] sm:text-[11px] py-1.5 rounded-lg text-center flex items-center justify-center gap-1 transition-all active:scale-[0.98] shadow-sm relative overflow-hidden"
                                                    style={{ filter: 'none' }}
                                                >
                                                    <span className="relative z-10 flex items-center justify-center gap-1">
                                                        {t("leadCard.completeEkyc")} <ChevronRight className="w-3 h-3" />
                                                    </span>
                                                    <div className="c-button__blobs" style={{ filter: 'url(#goo-hero)' }}>
                                                        <div /><div /><div />
                                                    </div>
                                                </Link>
                                            )}
                                            
                                            <button
                                                type="button"
                                                onClick={() => setShowLeadCard(false)}
                                                className="px-3 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg text-[9px] sm:text-[10px] font-bold py-1.5 transition-all active:scale-[0.98]"
                                            >
                                                {t("leadCard.checkNewVehicle")}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Right Side: Chat Integration */}
                                    {latestLead.chatThreadId && (
                                        <div className="flex-[0.9] md:max-w-[22rem] md:pl-4 lg:pl-6 flex flex-col justify-between space-y-3 pt-3 md:pt-0">
                                            <div className="space-y-2.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-[8px] sm:text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100/50">
                                                        {t("leadCard.negotiationLive")}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100 animate-pulse">
                                                        <span className="w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
                                                        {t("leadCard.active")}
                                                    </span>
                                                </div>

                                                {/* Chat Message Bubble */}
                                                {latestLead.latestChatMessage ? (
                                                    <div className="py-1.5 px-2.5 bg-emerald-50/40 rounded-xl border border-emerald-100/25 space-y-1">
                                                        <div className="flex items-center justify-between gap-2 border-b border-emerald-500/10 pb-0.5">
                                                            <p className="text-[9px] font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                                                                <MessageSquare className="w-3 h-3 text-emerald-600 animate-pulse" />
                                                                {latestLead.latestChatMessage.sender === "customer"
                                                                    ? t("leadCard.senderYou")
                                                                    : latestLead.latestChatMessage.sender === "system"
                                                                    ? t("leadCard.senderSystem")
                                                                    : t("leadCard.senderPartner")}
                                                            </p>
                                                            {latestLead.latestChatMessage.createdAt && (
                                                                <span className="text-[8px] text-slate-400 font-semibold">
                                                                    {new Date(latestLead.latestChatMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-[10px] text-slate-600 font-semibold leading-relaxed flex items-start gap-1">
                                                            <span className="shrink-0 text-emerald-500">💬</span>
                                                            &ldquo;{latestLead.latestChatMessage.message}&rdquo;
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="py-1.5 px-2.5 bg-emerald-50/40 rounded-xl border border-emerald-100/25 space-y-1">
                                                        <p className="text-[9px] font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                                                            <MessageSquare className="w-3 h-3 text-emerald-600" />
                                                            {t("leadCard.chatStatus")}
                                                        </p>
                                                        <p className="text-[10px] text-slate-600 font-semibold italic flex items-start gap-1">
                                                            <span className="shrink-0 text-emerald-500">💬</span>
                                                            {t("leadCard.noMessages")}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pt-0.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowChatModal(true)}
                                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] sm:text-[11px] py-1.5 rounded-lg text-center flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] shadow-sm shadow-emerald-600/15"
                                                >
                                                    <MessageSquare className="w-3.5 h-3.5" />
                                                    <span>{t("leadCard.startNegotiation")}</span>
                                                    <ChevronRight className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.6 }}
                            className={`${plusJakartaSans.className} w-full max-w-[28rem]`}
                        >
                            <motion.div
                                animate={{
                                    borderColor: [
                                        "rgba(227, 30, 36, 0.22)",
                                        "rgba(227, 30, 36, 0.7)",
                                        "rgba(227, 30, 36, 0.22)",
                                    ],
                                    boxShadow: [
                                        "0 0 0 0px rgba(227, 30, 36, 0), 0 8px 24px rgba(0, 0, 0, 0.05)",
                                        "0 0 0 4px rgba(227, 30, 36, 0.14), 0 10px 28px rgba(227, 30, 36, 0.16)",
                                        "0 0 0 0px rgba(227, 30, 36, 0), 0 8px 24px rgba(0, 0, 0, 0.05)",
                                    ],
                                }}
                                transition={{
                                    duration: 1.6,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="bg-white/95 p-2 sm:p-2.5 rounded-xl border-[1.5px] border-[#E31E24]/30 focus-within:!border-[#E31E24]/80 transition-colors duration-300"
                            >
                                <form onSubmit={handleFetchData} className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                    <div className="w-full sm:flex-1 flex items-center pl-2 pr-1 gap-2.5 py-1 sm:py-0">
                                        <div className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg bg-slate-50 shrink-0 border border-slate-100">
                                            <img src="/herologo.png" className="w-7 h-7 sm:w-8 sm:h-8 object-contain" alt="Registration Logo" />
                                        </div>
                                        <div className="flex flex-col items-start overflow-hidden w-full">
                                            <span className="text-xs sm:text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-0.5">{t("hero.registrationLabel")}</span>
                                            <input
                                                type="text"
                                                placeholder={t("hero.registrationPlaceholder")}
                                                value={vehicleNumber}
                                                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                                                className="w-full bg-transparent text-slate-900 font-bold text-[15px] sm:text-[17px] focus:outline-none uppercase tracking-[0.08em] placeholder:text-sm sm:placeholder:text-[15px] placeholder:text-slate-400 placeholder:font-medium caret-[#E31E24]"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isFetching}
                                        className="c-button--gooey w-full sm:w-auto h-10 px-4 sm:px-5 bg-[#E31E24] text-white font-bold text-sm rounded-lg flex items-center justify-center gap-1.5 shrink-0 shadow-md shadow-red-500/10 active:scale-[0.98] disabled:opacity-70"
                                        style={{ filter: 'none' }}
                                    >
                                        <span className="relative z-10 flex items-center gap-1.5">
                                            {isFetching ? t("hero.fetching") : t("hero.getValuation")}
                                            {!isFetching && <ArrowRight className="w-4 h-4 transition-transform" />}
                                        </span>
                                        <div className="c-button__blobs" style={{ filter: 'url(#goo-hero)' }}>
                                            <div /><div /><div />
                                        </div>
                                    </button>
                                </form>
                            </motion.div>

                            {/* Buy a new vehicle link */}
                            <button
                                type="button"
                                onClick={() => {
                                    window.dispatchEvent(new CustomEvent('hero-buy-click'))
                                    const servicesEl = document.getElementById('valuation-card')
                                    if (servicesEl) servicesEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
                                }}
                                className="mt-3 w-full flex items-center justify-start lg:justify-start gap-1 pl-2 lg:pl-8 group"
                            >
                                <span className={`text-[14px] font-semibold transition-colors duration-500 underline underline-offset-2 group-hover:text-[#E31E24] ${isRed ? 'text-[#E31E24]' : 'text-slate-500'}`}>
                                    {t("hero.buyNewVehicle")}
                                </span>
                                <ChevronRight className={`w-4 h-4 transition-all duration-500 group-hover:translate-x-0.5 group-hover:text-[#E31E24] ${isRed ? 'text-[#E31E24]' : 'text-slate-300'}`} />
                            </button>

                            {/* Toggle link back to latest lead */}
                            {status === "authenticated" && latestLead && !showLeadCard && (
                                <button
                                    type="button"
                                    onClick={() => setShowLeadCard(true)}
                                    className="mt-3 w-full flex items-center justify-start lg:justify-start gap-1.5 pl-2 lg:pl-8 text-[13px] font-bold text-[#E31E24] hover:underline"
                                >
                                    <FileCheck className="w-4 h-4" /> {t("hero.viewActiveLead")}
                                </button>
                            )}
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Bottom Benefits Bar */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`${plusJakartaSans.className} relative z-30 w-full max-w-[1400px] mx-auto px-4 sm:px-6 ${isLeadVisible ? "mt-3 mb-4 sm:mb-6 lg:mb-8" : "mt-4 sm:mt-6 lg:mt-8 mb-6 sm:mb-10 lg:mb-12"}`}
            >
                <div className={`bg-white shadow-xl border border-slate-100/90 ${isLeadVisible ? "shadow-slate-200/50 rounded-2xl py-3 px-3 sm:py-3 sm:px-4 lg:py-4 lg:px-6" : "shadow-slate-200/60 rounded-[2rem] py-4 px-4 sm:py-5 sm:px-6 lg:py-6 lg:px-8"}`}>
                    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 ${isLeadVisible ? "gap-2" : "gap-3 sm:gap-4 lg:gap-2"}`}>
                        {features.map((feature, idx) => (
                            <motion.div 
                                key={idx}
                                whileHover={isLeadVisible ? { scale: 1.03, y: -2 } : { scale: 1.05, y: -4 }}
                                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                                className={`flex flex-col items-center text-center px-1 py-2 group/card transition-all duration-300 hover:bg-red-50/30 cursor-pointer last:col-span-2 sm:last:col-span-1 ${isLeadVisible ? "sm:py-3 rounded-xl" : "sm:py-4 rounded-2xl"}`}
                            >
                                <div className={`rounded-full bg-red-50 flex items-center justify-center text-[#E31E24] border border-red-100 shadow-sm transition-all duration-300 ${isLeadVisible ? "w-9 h-9 sm:w-9 sm:h-9 mb-1.5 group-hover/card:scale-105 group-hover/card:bg-[#E31E24] group-hover/card:text-white" : "w-10 h-10 sm:w-11 sm:h-11 mb-2.5 group-hover/card:scale-110 group-hover/card:bg-[#E31E24] group-hover/card:text-white group-hover/card:ring-4 group-hover/card:ring-red-100/50"}`}>
                                    <feature.icon className={isLeadVisible ? "w-4 h-4 sm:w-4 sm:h-4" : "w-4 h-4 sm:w-5 h-5"} />
                                </div>
                                <p className={`font-semibold text-slate-700 leading-snug group-hover/card:text-[#E31E24] transition-colors duration-300 max-w-[160px] ${isLeadVisible ? "text-[12px] sm:text-[11px] lg:text-[12px]" : "text-[13px] sm:text-xs lg:text-[13px]"}`}>
                                    {feature.text}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Chat Modal */}
            <AnimatePresence>
                {showChatModal && latestLead && latestLead.chatThreadId && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999] flex items-center justify-center p-3 sm:p-4">
                        {/* Backdrop click to close */}
                        <div className="absolute inset-0" onClick={() => setShowChatModal(false)} />
                        
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-2xl z-10 flex flex-col"
                        >
                            {/* Close Button overlaying the top right of ChatContainer's header */}
                            <button
                                onClick={() => setShowChatModal(false)}
                                className="absolute top-3 right-4 z-50 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-lg transition-all duration-200"
                                title="Close Chat"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            
                            <ChatContainer role="customer" threadId={latestLead.chatThreadId} />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}
