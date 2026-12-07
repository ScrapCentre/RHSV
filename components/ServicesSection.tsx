"use client"
import { motion, useInView, AnimatePresence } from "framer-motion"
import { useRef, useState } from "react"
import { ArrowRight, Phone, MessageCircle, MapPin } from "lucide-react"
import ValuationWizardCard from "./ValuationWizardCard"
import { useTranslations } from "next-intl"
import { useParams } from "next/navigation"

export default function ServicesSection() {
  const t = useTranslations("HomePage.services")
  const params = useParams()
  const isHindi = params?.locale === "hi"
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: false, amount: 0.1 })
  const [showTeamModal, setShowTeamModal] = useState(false)

  return (
    <section id="services" className="bg-white py-12 md:py-16 relative overflow-hidden" ref={containerRef}>
      {/* Subtle Background Elements & Moving Animations */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-slate-50/50 -skew-x-12 translate-x-1/2 pointer-events-none" />
      
      {/* Moving Light Orbs - Subtle & Professional */}
      <motion.div 
        animate={{ 
          x: [0, 100, 0],
          y: [0, 50, 0],
        }}
        transition={{ 
          duration: 20, 
          repeat: Infinity, 
          ease: "linear" 
        }}
        className="absolute top-20 left-10 w-[400px] h-[400px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div 
        animate={{ 
          x: [0, -80, 0],
          y: [0, 100, 0],
        }}
        transition={{ 
          duration: 25, 
          repeat: Infinity, 
          ease: "linear" 
        }}
        className="absolute bottom-20 right-10 w-[500px] h-[500px] bg-slate-200/40 rounded-full blur-[150px] pointer-events-none"
      />

      {/* Floating Geometric Accents */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/4 right-[10%] w-64 h-64 border border-slate-100 rounded-full opacity-20 pointer-events-none"
      >
        <div className="absolute top-0 left-1/2 w-2 h-2 bg-red-500 rounded-full -translate-x-1/2" />
      </motion.div>

      <div className="container mx-auto px-0 sm:px-6 relative z-10">

        {/* ── Section Header ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-10 lg:mb-12 px-5 sm:px-0">
          <div className="lg:col-span-7 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-3 mb-4"
            >
              <div className="relative w-10 h-1 bg-[#E31E24] overflow-hidden">
                <motion.div 
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
              </div>
              <span className="text-[#E31E24] font-bold text-[10px] uppercase tracking-[0.3em]">{t("tagline")}</span>
            </motion.div>

            <motion.h2
              className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-4 tracking-tight leading-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {t("heading")}
            </motion.h2>
            
            <motion.p
              className="text-slate-500 text-sm md:text-base max-w-xl font-medium leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {t("description")}
            </motion.p>
          </div>

          <motion.div
            className="lg:col-span-5 w-full max-w-[450px] lg:max-w-none justify-self-center lg:justify-self-end"
            initial={{ opacity: 0, x: 20 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <img 
              src="/frontpage/hd.png" 
              alt="Situation illustrations" 
              className="w-full h-auto object-contain mx-auto"
            />
          </motion.div>
        </div>

        {/* ── Main Component ── */}
        <div className="relative scroll-mt-24" id="valuation-card">
          <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <ValuationWizardCard />
          </motion.div>
        </div>

        {/* ── Bottom Assistance ── */}
        <motion.div
          className="mt-8 bg-[#E31E24] rounded-xl px-5 sm:px-6 py-3 sm:py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 shadow-md shadow-red-500/20"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="flex items-center gap-3 text-white text-xs sm:text-sm font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse shrink-0" />
            <span>{t("support")}</span>
          </div>
          
          <button 
            type="button"
            onClick={() => setShowTeamModal(true)}
            className="group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-white text-[#E31E24] hover:bg-red-50 rounded-lg font-extrabold text-xs sm:text-sm transition-all shadow-sm active:scale-[0.98] w-full sm:w-auto cursor-pointer"
          >
            <span>{t("assistanceLink")}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>
        </motion.div>

      </div>

      {/* Team Contact Modal */}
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
                    <p className="text-xs text-slate-500 font-medium">Direct dispatch &amp; paperwork support</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {/* Option 1: Direct Phone */}
                <a
                  href="tel:+919839447733"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-red-50/60 hover:bg-red-50 border border-red-100 text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E31E24] text-white flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Direct Hotline</div>
                      <div className="text-sm font-black text-slate-900">+91-9839447733</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#E31E24]">Call Now →</span>
                </a>

                {/* Option 2: WhatsApp Chat */}
                <a
                  href="https://wa.me/919839447733?text=Hello%20ScrapCentre,%20I%20have%20a%20vehicle%20to%20scrap."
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
                      <div className="text-sm font-black text-slate-900">Chat with RVSF Specialist</div>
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
                    26-A &amp; B, Block-E, Panki, Kalpi Road, Kanpur - 208020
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
    </section>
  )
}
