"use client"

import React, { useState, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence, useInView } from "framer-motion"
import {
    Car, Recycle, ShoppingCart, ArrowRight, ArrowLeft, ChevronRight,
    Zap, Shield, Sparkles, CheckCircle, Search,
    MapPin, Calendar, User, Phone, ClipboardList,
    Smartphone, Lock, Fuel, Gauge, Home, Loader2,
    Camera, UploadCloud
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { getFirebaseAuth } from "@/lib/firebase"
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth"
import { signIn } from "next-auth/react"
import { useToast } from "@/hooks/use-toast"
import confetti from "canvas-confetti"
import { lookupVehicle } from "@/app/actions"
import {
    SiSuzuki, SiHyundai, SiTata, SiMahindra, SiToyota, SiHonda,
    SiKia, SiSkoda, SiVolkswagen, SiMg, SiNissan, SiRenault, SiFord, SiJeep
} from "@icons-pack/react-simple-icons"


import { indiaData, states as STATES } from "@/lib/india-data"
import { trackEvent } from "@/lib/analytics"

const getWizardStepName = (serviceType: string, step: number): string => {
    if (serviceType === "scrap") {
        const names: Record<number, string> = {
            0: "reg_lookup",
            1: "vehicle_details",
            2: "buy_new_question",
            3: "desired_new_car",
            4: "phone_otp",
        };
        return names[step] ?? `scrap_step_${step}`;
    }
    if (serviceType === "buy") {
        const names: Record<number, string> = {
            0: "desired_car_and_location",
            1: "contact_name",
            2: "phone_otp",
        };
        return names[step] ?? `buy_step_${step}`;
    }
    return `step_${step}`;
};

// ─── Data Definitions ─────────────────────────────────────────────────────────

const maskOwnerName = (fullName: string): string => {
    if (!fullName || !fullName.trim()) return ""
    return fullName
        .trim()
        .split(/\s+/)
        .map((part) => {
            if (part.length <= 1) return part
            return part[0] + "x".repeat(part.length - 1)
        })
        .join(" ")
}

const BRANDS = ["Maruti Suzuki", "Hyundai", "Tata", "Mahindra", "Toyota", "Honda", "Kia", "Skoda", "Volkswagen", "MG", "Nissan", "Renault", "Other"]

const BRAND_MODELS: Record<string, string[]> = {
    "Maruti Suzuki": ["Swift", "Baleno", "Brezza", "WagonR", "Dzire", "Ertiga", "Alto", "Celerio", "Grand Vitara", "Other"],
    "Hyundai": ["Creta", "i20", "Venue", "Grand i10 Nios", "Verna", "Exter", "Alcazar", "Tucson", "Other"],
    "Tata": ["Nexon", "Punch", "Harrier", "Safari", "Tiago", "Altroz", "Tigor", "Curvv", "Other"],
    "Mahindra": ["Thar", "XUV700", "Scorpio-N", "Scorpio Classic", "Bolero", "XUV3XO", "Thar Roxx", "XUV400", "Other"],
    "Toyota": ["Innova Crysta", "Innova Hycross", "Fortuner", "Glanza", "Urban Cruiser Taisor", "Hilux", "Camry", "Other"],
    "Honda": ["City", "Amaze", "Elevate", "City Hybrid", "Other"],
    "Kia": ["Seltos", "Sonet", "Carens", "EV6", "Carnival", "Other"],
    "Skoda": ["Kushaq", "Slavia", "Kodiaq", "Superb", "Other"],
    "Volkswagen": ["Taigun", "Virtus", "Tiguan", "Other"],
    "MG": ["Hector", "Astor", "ZS EV", "Comet EV", "Gloster", "Other"],
    "Nissan": ["Magnite", "Kicks", "Other"],
    "Renault": ["Kwid", "Triber", "Kiger", "Other"]
}

const YEARS = ["2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "Older"]
const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"]

type BrandIcon = React.ComponentType<{ size?: number | string; color?: string; className?: string; title?: string }>

const BRAND_LOGOS: Record<string, BrandIcon> = {
    "Maruti Suzuki": SiSuzuki,
    "Hyundai": SiHyundai,
    "Tata": SiTata,
    "Mahindra": SiMahindra,
    "Toyota": SiToyota,
    "Honda": SiHonda,
    "Kia": SiKia,
    "Skoda": SiSkoda,
    "Volkswagen": SiVolkswagen,
    "MG": SiMg,
    "Nissan": SiNissan,
    "Renault": SiRenault,
    "Ford": SiFord,
    "Jeep": SiJeep,
}

const BrandLogo = ({ brand, className }: { brand: string; className?: string }) => {
    const Icon = BRAND_LOGOS[brand]
    if (!Icon) return null
    return <Icon color="default" className={className} title={brand} />
}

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

const matchState = (detectedState: string): string => {
    if (!detectedState) return "";
    const cleanState = detectedState.toLowerCase().replace(/[^a-z0-9]/g, "");

    const matched = STATES.find(s => {
        const cleanS = s.toLowerCase().replace(/[^a-z0-9]/g, "");
        return cleanS === cleanState || cleanState.includes(cleanS) || cleanS.includes(cleanState);
    });
    if (matched) return matched;

    if (cleanState.includes("delhi") || cleanState === "nct") return "Delhi";
    if (cleanState.includes("uttarpradesh") || cleanState === "up") return "Uttar Pradesh";
    if (cleanState.includes("haryana") || cleanState === "hr") return "Haryana";
    if (cleanState.includes("punjab") || cleanState === "pb") return "Punjab";
    if (cleanState.includes("maharashtra") || cleanState === "mh") return "Maharashtra";
    if (cleanState.includes("karnataka") || cleanState === "ka") return "Karnataka";
    if (cleanState.includes("tamilnadu") || cleanState === "tn") return "Tamil Nadu";
    if (cleanState.includes("westbengal") || cleanState === "wb") return "West Bengal";
    if (cleanState.includes("jammu") || cleanState === "jk") return "Jammu and Kashmir";
    return "";
};

const matchCity = (state: string, postOffices: any[]): string => {
    if (!state || !postOffices || postOffices.length === 0) return "";
    const citiesList = indiaData[state] || [];

    const isPlaceholder = (val: string): boolean => {
        const clean = val.toLowerCase().replace(/[^a-z0-9]/g, "");
        return clean === "" || clean === "na" || clean === "null" || clean === "none" || clean === "notapplicable";
    };

    // 1. Try exact match first on District, Division, Block, then Name
    const fieldsToTry = ["District", "Division", "Block", "Name"];
    for (const field of fieldsToTry) {
        for (const po of postOffices) {
            const val = po[field];
            if (!val || isPlaceholder(val)) continue;
            const cleanVal = val.toLowerCase().replace(/[^a-z0-9]/g, "");

            const matched = citiesList.find(c => {
                const cleanC = c.toLowerCase().replace(/[^a-z0-9]/g, "");
                return cleanC === cleanVal;
            });
            if (matched) return matched;
        }
    }

    // 2. Try fuzzy (includes) match if no exact match found
    for (const field of fieldsToTry) {
        for (const po of postOffices) {
            const val = po[field];
            if (!val || isPlaceholder(val)) continue;
            const cleanVal = val.toLowerCase().replace(/[^a-z0-9]/g, "");
            if (cleanVal.length < 3) continue; // Skip very short values for fuzzy matching

            const matched = citiesList.find(c => {
                const cleanC = c.toLowerCase().replace(/[^a-z0-9]/g, "");
                if (cleanC.length < 3) return false;
                return cleanVal.includes(cleanC) || cleanC.includes(cleanVal);
            });
            if (matched) return matched;
        }
    }

    // 3. Fallback: match on the first post office District directly using simple match
    const firstPo = postOffices[0];
    if (firstPo && firstPo.District && !isPlaceholder(firstPo.District)) {
        const cleanDist = firstPo.District.toLowerCase().replace(/[^a-z0-9]/g, "");
        const matched = citiesList.find(c => {
            const cleanC = c.toLowerCase().replace(/[^a-z0-9]/g, "");
            return cleanC === cleanDist || (cleanDist.length >= 3 && cleanC.length >= 3 && (cleanDist.includes(cleanC) || cleanC.includes(cleanDist)));
        });
        if (matched) return matched;
    }

    return "";
};

const matchCityByName = (state: string, detectedCity: string): string => {
    if (!state || !detectedCity) return "";
    const citiesList = indiaData[state] || [];
    const cleanVal = detectedCity.toLowerCase().replace(/[^a-z0-9]/g, "");

    // Try exact match first
    let matched = citiesList.find(c => {
        const cleanC = c.toLowerCase().replace(/[^a-z0-9]/g, "");
        return cleanC === cleanVal;
    });
    if (matched) return matched;

    // Try fuzzy match
    if (cleanVal.length >= 3) {
        matched = citiesList.find(c => {
            const cleanC = c.toLowerCase().replace(/[^a-z0-9]/g, "");
            return cleanC.length >= 3 && (cleanVal.includes(cleanC) || cleanC.includes(cleanVal));
        });
        if (matched) return matched;
    }

    return "";
};

const triggerConfetti = (durationSeconds: number) => {
    if (typeof window === "undefined") return;
    const duration = durationSeconds * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

    const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
};

// ─── Wizard Component ─────────────────────────────────────────────────────────

export default function ValuationWizardCard() {
    const t = useTranslations("HomePage.valuationWizard")
    const router = useRouter()
    const { toast } = useToast()
    const [mode, setMode] = useState<"options" | "wizard" | "success" | "scrap-valuation" | "buy-valuation">("wizard")
    const [serviceType, setServiceType] = useState<string>("")
    const [step, setStep] = useState(0)
    const [direction, setDirection] = useState(1)
    const [fromHero, setFromHero] = useState(false)
    const [quoteId, setQuoteId] = useState("")

    // Brand & Model selection states
    const [selectedBrand, setSelectedBrand] = useState("")
    const [selectedModel, setSelectedModel] = useState("")
    const [customBrand, setCustomBrand] = useState("")
    const [customModel, setCustomModel] = useState("")

    useEffect(() => {
        setQuoteId("SC-" + Math.random().toString(36).substr(2, 6).toUpperCase())
    }, [])

    useEffect(() => {
        if (serviceType === "scrap" && step === 8) {
            triggerConfetti(2);
        }
    }, [step, serviceType]);

    // Form Data
    const [formData, setFormData] = useState({
        regNo: "",
        brand: "",
        model: "",
        year: "",
        weight: "",
        kms: "",
        fuel: "",
        name: "",
        address: "",
        phone: "",
        otp: "",
        desiredCompany: "",
        desiredModel: "",
        buyNew: "no",
        pincode: "",
        state: "",
        city: "",
        carPhoto: "",
        ownerName: ""
    })

    // Sync desiredCompany & desiredModel selection states with form data
    useEffect(() => {
        if (formData.desiredCompany) {
            if (BRANDS.includes(formData.desiredCompany)) {
                if (selectedBrand !== formData.desiredCompany) {
                    setSelectedBrand(formData.desiredCompany);
                }
            } else {
                if (selectedBrand !== "Other") {
                    setSelectedBrand("Other");
                }
                if (customBrand !== formData.desiredCompany) {
                    setCustomBrand(formData.desiredCompany);
                }
            }
        }
        if (formData.desiredModel) {
            const modelsList = formData.desiredCompany ? BRAND_MODELS[formData.desiredCompany] : [];
            if (modelsList && modelsList.includes(formData.desiredModel)) {
                if (selectedModel !== formData.desiredModel) {
                    setSelectedModel(formData.desiredModel);
                }
            } else {
                if (selectedModel !== "Other") {
                    setSelectedModel("Other");
                }
                if (customModel !== formData.desiredModel) {
                    setCustomModel(formData.desiredModel);
                }
            }
        }
    }, [formData.desiredCompany, formData.desiredModel, selectedBrand, selectedModel, customBrand, customModel]);

    // Listen for vehicle data from Hero section
    useEffect(() => {
        const handleHeroData = (e: CustomEvent) => {
            const data = e.detail
            setFormData(prev => ({
                ...prev,
                regNo: data.regNo || "",
                brand: data.brand || "",
                model: data.model || "",
                year: data.year || "",
                weight: data.weight || "",
                fuel: data.fuel || "",
                ownerName: data.ownerName || "",
                name: data.name || data.ownerName || prev.name || "",
                address: data.address || "",
                pincode: data.pincode || prev.pincode
            }))
            setFromHero(true)
            setServiceType("scrap") // Bypasses Situation selection and directly sets to scrap flow
            setStep(1)              // Directly opens step 1: Verify Vehicle Details
            setMode("wizard")
            trackEvent("valuation_started", {
                service_type: "scrap",
                entry_point: "hero_reg_lookup",
                page_path: window.location.pathname,
            })
        }
        window.addEventListener('hero-vehicle-data', handleHeroData as EventListener)
        return () => window.removeEventListener('hero-vehicle-data', handleHeroData as EventListener)
    }, [])

    // Auto-fetch vehicle details if URL contains 'reg' query parameter
    useEffect(() => {
        if (typeof window === "undefined") return;
        const searchParams = new URLSearchParams(window.location.search);
        const regParam = searchParams.get("reg");
        if (regParam && regParam.trim().length >= 4) {
            const cleanReg = regParam.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
            setFormData(prev => ({ ...prev, regNo: cleanReg }));
            setServiceType("scrap");
            setStep(1);
            setMode("wizard");
            setFromHero(true);
            trackEvent("valuation_started", {
                service_type: "scrap",
                entry_point: "url_reg_param",
                page_path: window.location.pathname,
            });
            trackEvent("rc_lookup_attempted", {
                service_type: "scrap",
                entry_point: "url_reg_param",
            });

            lookupVehicle(cleanReg).then(rawData => {
                if (rawData && !rawData.error) {
                    trackEvent("rc_lookup_result", {
                        status: "success",
                        service_type: "scrap",
                        entry_point: "url_reg_param",
                    });
                    const data = rawData?.data?.client_id ? rawData.data : rawData;
                    const addressString = data.present_address || data.permanent_address || "";
                    const pincodeMatch = addressString.match(/\b\d{6}\b/);
                    const pincode = pincodeMatch ? pincodeMatch[0] : "";

                    setFormData(prev => ({
                        ...prev,
                        brand: data.maker_description || data.maker_name || data.maker || data.rc_maker || prev.brand || "",
                        model: data.model_description || data.model_name || data.maker_model || data.model || data.rc_model || data.rc_model_name || prev.model || "",
                        year: data.registration_date ? data.registration_date.split('-')[0] : data.manufacturing_year || prev.year || "",
                        weight: data.vehicle_weight || data.unladen_weight || prev.weight || "",
                        fuel: normalizeFuelType(data.fuel_type) || prev.fuel,
                        ownerName: data.owner_name || data.owner || prev.ownerName || "",
                        name: data.owner_name || data.owner || prev.name || "",
                        address: addressString || prev.address,
                        pincode: pincode || prev.pincode
                    }));
                } else {
                    trackEvent("rc_lookup_result", {
                        status: "not_found",
                        service_type: "scrap",
                        entry_point: "url_reg_param",
                    });
                }
            }).catch(err => {
                console.error("Auto lookup error from query param:", err);
                trackEvent("rc_lookup_result", {
                    status: "error",
                    service_type: "scrap",
                    entry_point: "url_reg_param",
                });
                trackEvent("valuation_error", {
                    error_step: "rc_lookup",
                    error_reason: "url_rc_api_failed",
                    service_type: "scrap",
                });
            });
        }
    }, []);

    // Listen for "buy a new vehicle" click from Hero section
    useEffect(() => {
        const handleHeroBuyClick = () => {
            setFromHero(false)
            setServiceType("buy")
            setStep(0)
            setDirection(1)
            setMode("wizard")
            trackEvent("valuation_started", {
                service_type: "buy",
                entry_point: "hero_buy_cta",
                page_path: window.location.pathname,
            })
        }
        window.addEventListener('hero-buy-click', handleHeroBuyClick as EventListener)
        return () => window.removeEventListener('hero-buy-click', handleHeroBuyClick as EventListener)
    }, [])

    // Backup: ensure hero flow always skips to Step 2 (Verify Vehicle Details)
    // This catches cases where the event-based setServiceType is lost (e.g. React Strict Mode double-mount)
    useEffect(() => {
        if (fromHero && formData.regNo && !serviceType) {
            setServiceType("scrap")
            setStep(1)
            setDirection(1)
        }
    }, [fromHero, formData.regNo, serviceType])

    const [isFetching, setIsFetching] = useState(false)
    const [isSendingOtp, setIsSendingOtp] = useState(false)
    const [isVerifying, setIsVerifying] = useState(false)
    const [isDetectingLocation, setIsDetectingLocation] = useState(false)
    const [isUploadingImage, setIsUploadingImage] = useState(false)

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploadingImage(true)
        const uploadData = new FormData()
        uploadData.append("file", file)

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: uploadData,
            })

            if (!res.ok) {
                throw new Error("Failed to upload image")
            }

            const data = await res.json()
            if (data.success && data.url) {
                setFormData(prev => ({ ...prev, carPhoto: data.url }))
                toast({
                    title: "Image Uploaded",
                    description: "Your vehicle image has been successfully uploaded to Cloudinary.",
                })
            } else {
                throw new Error(data.message || "Upload failed")
            }
        } catch (err: any) {
            console.error("Error uploading image:", err)
            trackEvent("valuation_error", {
                error_step: "photo_upload",
                error_reason: "upload_failed",
                service_type: serviceType || "scrap",
            })
            toast({
                title: "Upload Failed",
                description: err.message || "Could not upload image. Please try again.",
                variant: "destructive"
            })
        } finally {
            setIsUploadingImage(false)
        }
    }

    const verifyAndFillViaPincode = async (pincode: string): Promise<boolean> => {
        console.log("verifyAndFillViaPincode: Triggered for pincode", pincode);
        try {
            const res = await fetch(`/api/location/pincode?pincode=${pincode}`);
            console.log("verifyAndFillViaPincode: HTTP status", res.status);
            if (!res.ok) {
                console.warn("verifyAndFillViaPincode: API request failed with status", res.status);
                return false;
            }
            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                console.warn("verifyAndFillViaPincode: Response is not JSON", contentType);
                return false;
            }

            const resData = await res.json();
            console.log("verifyAndFillViaPincode: Received data", resData);
            let postalData = null;
            if (resData) {
                if (resData.success && Array.isArray(resData.data)) {
                    postalData = resData.data;
                } else if (Array.isArray(resData)) {
                    postalData = resData;
                }
            }
            console.log("verifyAndFillViaPincode: Extracted postalData", postalData);

            if (postalData && postalData[0] && postalData[0].Status === "Success") {
                const postOffices = postalData[0].PostOffice || [];
                if (postOffices.length > 0) {
                    const postOffice = postOffices[0];
                    const matchedState = matchState(postOffice.State);
                    console.log("verifyAndFillViaPincode: matchedState", matchedState, "from raw state", postOffice.State);
                    if (matchedState) {
                        const matchedCity = matchCity(matchedState, postOffices);
                        console.log("verifyAndFillViaPincode: matchedCity", matchedCity);
                        setFormData(prev => ({
                            ...prev,
                            pincode: pincode,
                            state: matchedState,
                            city: matchedCity
                        }));
                        return true;
                    }
                }
            } else {
                console.warn("verifyAndFillViaPincode: Postal data status is not Success", postalData);
            }
        } catch (err) {
            console.error("verifyAndFillViaPincode: Postal API validation failed:", err);
        }
        return false;
    };

    // Auto-fetch state/city when a 6-digit Pincode is typed
    useEffect(() => {
        if (formData.pincode && formData.pincode.length === 6) {
            const runLookup = async () => {
                setIsDetectingLocation(true);
                const success = await verifyAndFillViaPincode(formData.pincode);
                setIsDetectingLocation(false);
                if (success) {
                    toast({
                        title: "Location Found",
                        description: "Auto-filled state and city details successfully."
                    });
                } else {
                    trackEvent("valuation_error", {
                        error_step: "pincode_lookup",
                        error_reason: "pincode_not_found",
                        service_type: serviceType || "unknown",
                    });
                    setFormData(prev => ({
                        ...prev,
                        state: "",
                        city: ""
                    }));
                    toast({
                        title: "Location Lookup Failed",
                        description: "Could not resolve pincode details. Please enter manually.",
                        variant: "destructive"
                    });
                }
            };
            runLookup();
        } else if (formData.pincode && formData.pincode.length < 6) {
            setFormData(prev => ({
                ...prev,
                state: "",
                city: ""
            }));
        }
    }, [formData.pincode]);

    // Valuation Pricing
    const [cdDiscount, setCdDiscount] = useState<number | null>(null)
    const [newCarPrice, setNewCarPrice] = useState<number | null>(null)
    const [registrationFee, setRegistrationFee] = useState<number | null>(null)
    const [isFetchingPrice, setIsFetchingPrice] = useState(false)
    const [baseScrapRate, setBaseScrapRate] = useState<number>(25) // Default to 25

    useEffect(() => {
        // Fetch global scrap rates with safe JSON parsing
        fetch('/api/settings/scrapRates')
            .then(res => {
                if (!res.ok) throw new Error(`scrapRates status ${res.status}`);
                const ct = res.headers.get('content-type');
                if (!ct || !ct.includes('application/json')) throw new Error('scrapRates response was not JSON');
                return res.json();
            })
            .then(data => {
                if (data && data.scrapPricePerKg) {
                    setBaseScrapRate(data.scrapPricePerKg);
                }
            })
            .catch(err => console.warn("Failed to fetch base scrap rate (using default 25):", err?.message || err));
    }, []);

    useEffect(() => {
        if ((formData.buyNew === "yes" || serviceType === "buy") && formData.desiredCompany && formData.desiredModel && !cdDiscount && !isFetchingPrice) {
            setIsFetchingPrice(true)
            fetch('/api/car-price', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ company: formData.desiredCompany, model: formData.desiredModel })
            })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        setCdDiscount(data.data.cdDiscount)
                        setNewCarPrice(data.data.basePrice)
                        setRegistrationFee(data.data.registrationFee)
                    }
                })
                .catch(err => {
                    console.error("Car price fetch error:", err)
                    // Set default discount if API fails to show something to the user
                    setCdDiscount(20000)
                    setNewCarPrice(800000)
                    setRegistrationFee(80000)
                })
                .finally(() => setIsFetchingPrice(false))
        }
    }, [formData.buyNew, serviceType, formData.desiredCompany, formData.desiredModel, cdDiscount, isFetchingPrice])

    // Scrap valuation calculations (shared between step 7 pre-auth and final page)
    const weightNum = parseInt(String(formData.weight).replace(/\D/g, '')) || 1200;
    const ratePerKg = baseScrapRate || 25;

    // Scrap value estimates
    const averageScrapValue = weightNum * ratePerKg;
    const minScrapValue = Math.round((weightNum * Math.max(1, ratePerKg - 5)) / 100) * 100;
    const maxScrapValue = Math.round((weightNum * (ratePerKg + 5)) / 100) * 100;

    // CD certificate value
    const potentialCDDiscount = (serviceType === "scrap" && formData.buyNew === "no") ? 0 : (cdDiscount !== null ? cdDiscount : 55000);

    // Totals for Scrap Flow
    const maxTotalBenefit = maxScrapValue + potentialCDDiscount;
    const dealerOemDiscount = 10000;
    const greenFinanceSavings = 15000;
    const greenInsuranceSavings = 8000;

    const grandTotalBenefit = averageScrapValue + potentialCDDiscount + dealerOemDiscount + greenFinanceSavings + greenInsuranceSavings;

    // 2-second count-up animation from 1 to grandTotalBenefit when valuation opens
    const [animatedBenefit, setAnimatedBenefit] = useState<number>(1)
    const scrapBenefitRef = useRef<HTMLDivElement | null>(null)
    const situationCardsRef = useRef<HTMLDivElement | null>(null)
    const isSituationInView = useInView(situationCardsRef, { once: false, amount: 0.15 })

    useEffect(() => {
        if (mode !== "scrap-valuation") return

        // On mobile only, scroll Total Potential Benefit card straight to the top of the screen
        if (typeof window !== "undefined" && window.innerWidth < 640) {
            setTimeout(() => {
                scrapBenefitRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }, 80)
        }

        const target = Math.max(1, grandTotalBenefit)
        const duration = 2000 // 2 seconds
        let startTime: number | null = null
        let rafId: number

        const tick = (now: number) => {
            if (startTime === null) startTime = now
            const elapsed = now - startTime
            const progress = Math.min(elapsed / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            const currentVal = Math.max(1, Math.round(1 + (target - 1) * eased))
            setAnimatedBenefit(currentVal)
            if (progress < 1) {
                rafId = requestAnimationFrame(tick)
            }
        }

        setAnimatedBenefit(1)
        rafId = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(rafId)
    }, [mode, grandTotalBenefit])

    // Calculations specifically for Buy New Vehicle Flow
    const calculatedNewCarPrice = newCarPrice || 850000;
    const calculatedRegFee = registrationFee || Math.round(calculatedNewCarPrice * 0.10);
    const calculatedCdDiscount = cdDiscount || Math.round(calculatedRegFee * 0.25);
    const buyDealerOemDiscount = 15000;
    const buyGreenFinanceSavings = 15000;
    const buyGreenInsuranceSavings = 8000;
    const buyTotalSavings = calculatedCdDiscount + buyDealerOemDiscount + buyGreenFinanceSavings + buyGreenInsuranceSavings;
    const buyStandardOnRoad = calculatedNewCarPrice + calculatedRegFee;
    const buyFinalEffectivePrice = Math.max(0, buyStandardOnRoad - buyTotalSavings);

    const formatCurrency = (amount: number) => amount.toLocaleString('en-IN');

    const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null)
    const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null)
    const [otpSent, setOtpSent] = useState(false)
    const [isSandboxMode, setIsSandboxMode] = useState(false)

    // Mobile-only OTP Auto-fill top 5-second prompt & WebOTP listener
    const [isMobileDevice, setIsMobileDevice] = useState(false)
    const [showTopOtpBanner, setShowTopOtpBanner] = useState(false)
    const otpAbortControllerRef = useRef<AbortController | null>(null)
    const otpInputRef = useRef<HTMLInputElement | null>(null)
    const capturedOtpRef = useRef<string | null>(null)

    useEffect(() => {
        if (typeof window !== "undefined") {
            const mobileRegex = /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i
            const isSmallTouch = window.matchMedia?.("(pointer: coarse)")?.matches && window.innerWidth <= 1024
            setIsMobileDevice(mobileRegex.test(navigator.userAgent) || Boolean(isSmallTouch))
        }
        return () => {
            otpAbortControllerRef.current?.abort()
        }
    }, [])

    const startWebOtpListener = () => {
        if (typeof window === "undefined" || !("OTPCredential" in window) || !navigator.credentials) return
        otpAbortControllerRef.current?.abort()
        const ac = new AbortController()
        otpAbortControllerRef.current = ac

        ;(navigator.credentials as any)
            .get({
                otp: { transport: ["sms"] },
                signal: ac.signal,
            })
            .then((content: any) => {
                if (content?.code) {
                    const digits = String(content.code).replace(/\D/g, "").slice(0, 6)
                    if (digits) {
                        capturedOtpRef.current = digits
                        setFormData((prev) => ({ ...prev, otp: digits }))
                        setShowTopOtpBanner(false)
                    }
                }
            })
            .catch(() => {
                // Ignore abort / timeout / unsupported SMS format
            })
    }

    useEffect(() => {
        if (!otpSent) {
            otpAbortControllerRef.current?.abort()
            otpAbortControllerRef.current = null
            capturedOtpRef.current = null
            setShowTopOtpBanner(false)
            return
        }

        if (isMobileDevice) {
            setShowTopOtpBanner(true)
            const hideTimer = setTimeout(() => {
                setShowTopOtpBanner(false)
            }, 5000)
            return () => clearTimeout(hideTimer)
        }
    }, [otpSent, isMobileDevice])

    const handleEnableOtpAutoFill = () => {
        setShowTopOtpBanner(false)

        if (capturedOtpRef.current) {
            const code = capturedOtpRef.current
            setFormData((prev) => ({ ...prev, otp: code }))
        } else if (!otpAbortControllerRef.current || otpAbortControllerRef.current.signal.aborted) {
            startWebOtpListener()
        }

        // Re-focus OTP input so mobile OS keyboard (Gboard / iOS) immediately surfaces the SMS OTP suggestion
        if (otpInputRef.current) {
            otpInputRef.current.blur()
            setTimeout(() => {
                otpInputRef.current?.focus()
            }, 60)
        }
    }

    const getOrCreateRecaptcha = (): RecaptchaVerifier => {
        if (recaptchaVerifierRef.current) return recaptchaVerifierRef.current
        const verifier = new RecaptchaVerifier(getFirebaseAuth(), 'wizard-recaptcha-container', {
            size: 'invisible',
            callback: () => { },
            'expired-callback': () => {
                recaptchaVerifierRef.current = null
            }
        })
        recaptchaVerifierRef.current = verifier
        return verifier
    }

    const handleFetchLocation = async () => {
        setIsDetectingLocation(true);

        try {
            // Try high-accuracy IP Geolocation first (extremely fast, requires zero browser prompts)
            const ipRes = await fetch("https://ipapi.co/json/");
            if (ipRes.ok) {
                const contentType = ipRes.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const ipData = await ipRes.json();
                    let pincode = "";
                    if (ipData && ipData.postal) {
                        pincode = ipData.postal.replace(/\D/g, '').slice(0, 6);
                    }

                    if (pincode && pincode.length === 6) {
                        const success = await verifyAndFillViaPincode(pincode);
                        if (success) {
                            toast({
                                title: "Location Auto-detected",
                                description: "Resolved location details from network IP."
                            });
                            setIsDetectingLocation(false);
                            return;
                        }
                    }

                    const detectedState = ipData.region || ipData.state || "";
                    const detectedCity = ipData.city || "";
                    const matchedState = matchState(detectedState);
                    if (matchedState) {
                        const matchedCity = matchCityByName(matchedState, detectedCity);
                        setFormData(prev => ({
                            ...prev,
                            pincode: pincode || prev.pincode,
                            state: matchedState,
                            city: matchedCity || prev.city
                        }));
                        toast({
                            title: "Location Auto-detected (Approximate)",
                            description: `Based on your IP: ${matchedCity || detectedCity || "Select City"}, ${matchedState}`
                        });
                        setIsDetectingLocation(false);
                        return;
                    }
                }
            }
        } catch (ipError) {
            console.warn("IP geolocation failed, falling back to GPS:", ipError);
        }

        // Fallback: HTML5 GPS Geolocation API
        if (!navigator.geolocation) {
            toast({
                title: "Not Supported",
                description: "Geolocation is not supported by your browser.",
                variant: "destructive"
            });
            setIsDetectingLocation(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
                    if (!res.ok) throw new Error("Failed to fetch address details");

                    const contentType = res.headers.get("content-type");
                    if (!contentType || !contentType.includes("application/json")) throw new Error("Nominatim response was not JSON");

                    const data = await res.json();
                    const address = data.address || {};
                    const detectedPostcode = (address.postcode || "").replace(/\s/g, "");
                    const cleanedPincode = detectedPostcode.replace(/\D/g, '').slice(0, 6);

                    if (cleanedPincode && cleanedPincode.length === 6) {
                        const success = await verifyAndFillViaPincode(cleanedPincode);
                        if (success) {
                            toast({
                                title: "Location Auto-detected",
                                description: "Resolved location details from GPS coordinates."
                            });
                            setIsDetectingLocation(false);
                            return;
                        }
                    }

                    const detectedState = address.state || address.region || "";
                    const detectedCity = address.city || address.town || address.village || address.suburb || address.county || address.state_district || address.city_district || "";
                    const matchedState = matchState(detectedState);

                    if (matchedState) {
                        const matchedCity = matchCityByName(matchedState, detectedCity);
                        setFormData(prev => ({
                            ...prev,
                            state: matchedState,
                            city: matchedCity || prev.city,
                            pincode: cleanedPincode || prev.pincode
                        }));
                        toast({
                            title: "Location Auto-detected (GPS)",
                            description: `Coordinates resolved to: ${matchedCity || detectedCity || "Select City"}, ${matchedState}`
                        });
                    } else {
                        throw new Error(`Could not map detected state "${detectedState}" to India states list`);
                    }
                } catch (error: any) {
                    console.error("Reverse lookup error:", error);
                    toast({
                        title: "Fetch Failed",
                        description: "Could not retrieve exact location details. Please select manually.",
                        variant: "destructive"
                    });
                } finally {
                    setIsDetectingLocation(false);
                }
            },
            (error) => {
                console.error("Geolocation error:", error);
                let msg = "Please enable GPS and try again.";
                if (error.code === error.PERMISSION_DENIED) {
                    msg = "Location permission denied. Please select manually.";
                }
                toast({
                    title: "Access Denied",
                    description: msg,
                    variant: "destructive"
                });
                setIsDetectingLocation(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleOptionClick = (key: string) => {
        setServiceType(key)
        setMode("wizard")
        setStep(0)
        setOtpSent(false)
        setFromHero(false)
        setSelectedBrand("")
        setSelectedModel("")
        setCustomBrand("")
        setCustomModel("")
        setFormData({
            regNo: "", brand: "", model: "", year: "", weight: "", kms: "", fuel: "", name: "", address: "", phone: "", otp: "", desiredCompany: "", desiredModel: "", buyNew: "no", pincode: "", state: "", city: "", carPhoto: "", ownerName: ""
        })
        trackEvent("valuation_started", {
            service_type: key,
            entry_point: "wizard_option",
            page_path: window.location.pathname,
        })
    }

    const nextStep = () => {
        trackEvent("valuation_step_completed", {
            service_type: serviceType || "unknown",
            step_number: step,
            step_name: getWizardStepName(serviceType, step),
            page_path: window.location.pathname,
        })
        setDirection(1)
        // In Scrap flow, after Verify Vehicle Details (step 1), go directly to Unlock Valuation (step 4)
        if (serviceType === "scrap" && step === 1) {
            setStep(4)
        } else {
            setStep(s => s + 1)
        }
    }

    const prevStep = () => {
        setDirection(-1)
        // When fromHero, step 1 is the first flow step, so go back to situation selection
        if (fromHero && serviceType && step === 1) {
            setFromHero(false) // Clear hero flag so backup useEffect doesn't re-trigger
            setServiceType("")
            setOtpSent(false)
        } else if (serviceType && step === 0) {
            setServiceType("")
            setOtpSent(false)
        } else if (serviceType === "scrap" && step === 4) {
            setStep(1) // Back to Verify Vehicle Details
        } else if (step > 0) {
            setStep(s => s - 1)
        }
    }

    const currentStepDisplay = () => {
        if (!serviceType) return 1
        let display = step + 2 // +1 for 0-indexing, +1 for initial selection step
        if (fromHero) display -= 1 // vehicle number step is skipped
        if (serviceType === "scrap" && step >= 4) display -= 2 // buyNew & desired brand/model steps removed
        return display
    }

    const handleRegSubmit = async () => {
        if (!formData.regNo) return

        // Basic Registration Number Validation (e.g. DL01AB1234 or DL-01-AB-1234)
        const cleanReg = formData.regNo.replace(/[^a-zA-Z0-9]/g, "");
        if (cleanReg.length < 6) {
            trackEvent("valuation_error", {
                error_step: "rc_lookup",
                error_reason: "invalid_reg_format",
                service_type: serviceType || "scrap",
            });
            toast({
                title: "Invalid Format",
                description: "Please enter a valid registration number.",
                variant: "destructive"
            });
            return;
        }

        setIsFetching(true)
        trackEvent("rc_lookup_attempted", {
            service_type: serviceType || "scrap",
            entry_point: "wizard_input",
        });
        const startTime = Date.now();
        try {
            const rawData = await lookupVehicle(formData.regNo);
            if (rawData.error) {
                throw new Error(rawData.error);
            }

            const data = rawData?.data?.client_id ? rawData.data : rawData;
            const addressString = data.present_address || data.permanent_address || "";
            const pincodeMatch = addressString.match(/\b\d{6}\b/);
            const pincode = pincodeMatch ? pincodeMatch[0] : "";

            setFormData(prev => ({
                ...prev,
                brand: data.maker_description || data.maker_name || data.maker || data.rc_maker || "",
                model: data.model_description || data.model_name || data.maker_model || data.model || data.rc_model || data.rc_model_name || "",
                year: data.registration_date ? data.registration_date.split('-')[0] : data.manufacturing_year || "",
                weight: data.vehicle_weight || data.unladen_weight || "",
                fuel: normalizeFuelType(data.fuel_type) || prev.fuel,
                ownerName: data.owner_name || data.owner || "",
                name: data.owner_name || data.owner || prev.name || "",
                address: addressString,
                pincode: pincode || prev.pincode
            }))

            trackEvent("rc_lookup_result", {
                status: "success",
                service_type: serviceType || "scrap",
                entry_point: "wizard_input",
            });

            toast({
                title: "Details Fetched",
                description: "We've auto-filled the vehicle info for you."
            })

            // Enforce minimum 2-second delay for the loading animation
            const elapsed = Date.now() - startTime;
            if (elapsed < 2000) {
                await new Promise(resolve => setTimeout(resolve, 2000 - elapsed));
            }

            nextStep()
        } catch (err: any) {
            console.error("Vehicle fetch error:", err)
            trackEvent("rc_lookup_result", {
                status: "error",
                service_type: serviceType || "scrap",
                entry_point: "wizard_input",
            });
            trackEvent("valuation_error", {
                error_step: "rc_lookup",
                error_reason: "rc_api_failed",
                service_type: serviceType || "scrap",
            });

            toast({
                title: "Fetch Failed",
                description: "Unable to retrieve data automatically. Please enter details manually.",
                variant: "destructive"
            })

            // Fallback for demo so user can still see the flow
            setFormData(prev => ({
                ...prev,
                brand: prev.brand || "",
                model: prev.model || "",
                year: prev.year || "",
                weight: prev.weight || "",
            }))

            // Enforce minimum 2-second delay for the loading animation
            const elapsed = Date.now() - startTime;
            if (elapsed < 2000) {
                await new Promise(resolve => setTimeout(resolve, 2000 - elapsed));
            }

            nextStep()
        } finally {
            setIsFetching(false)
        }
    }

    const handleSendOtp = async () => {
        if (formData.phone.length !== 10) return

        setIsSendingOtp(true)
        if (isMobileDevice) {
            // Start WebOTP listener BEFORE SMS arrives so fast messages are never missed
            startWebOtpListener()
        }
        trackEvent("otp_requested", {
            service_type: serviceType || "unknown",
            page_path: window.location.pathname,
        })
        try {
            // Try real Firebase OTP first
            const verifier = getOrCreateRecaptcha()
            const formattedPhone = `+91${formData.phone}`
            const confirmation = await signInWithPhoneNumber(getFirebaseAuth(), formattedPhone, verifier)
            setConfirmationResult(confirmation)
            setIsSandboxMode(false)
            setOtpSent(true)
            toast({
                title: "OTP Sent",
                description: "Please check your phone for the verification code.",
            })
        } catch (err: any) {
            recaptchaVerifierRef.current = null
            if (process.env.NODE_ENV === "production") {
                console.error("Firebase SMS failed in production:", err)
                trackEvent("valuation_error", {
                    error_step: "phone_otp",
                    error_reason: "otp_send_failed",
                    service_type: serviceType || "unknown",
                })
                toast({
                    title: "Failed to Send OTP",
                    description: err.message || "Failed to send verification code. Please verify your phone number and try again.",
                    variant: "destructive"
                })
            } else {
                // Gracefully fall back to Sandbox Mode (works when Firebase is not configured)
                console.warn("Firebase SMS failed, switching to Sandbox Mode:", err.message)
                setIsSandboxMode(true)
                setOtpSent(true)
                toast({
                    title: "OTP Ready",
                    description: "Use verification code 000000 to continue.",
                })
            }
        } finally {
            setIsSendingOtp(false)
        }
    }

    const submitLeadData = async () => {
        try {
            // Clean up data before sending to route validator
            const cleanData: any = { ...formData, serviceType };

            // Fallback for name since "Your Name" step is removed
            if (!cleanData.name) {
                cleanData.name = cleanData.ownerName || "Customer";
            }

            // Delete empty optional strings or format them
            if (cleanData.pincode === "") delete cleanData.pincode;
            if (cleanData.regNo === "") delete cleanData.regNo;

            if (cleanData.year === "") {
                delete cleanData.year;
            } else if (cleanData.year) {
                const yrNum = parseInt(cleanData.year, 10);
                if (!isNaN(yrNum)) {
                    cleanData.year = yrNum;
                } else {
                    delete cleanData.year;
                }
            }

            if (cleanData.kms === "") {
                delete cleanData.kms;
            } else if (cleanData.kms) {
                const kmsNum = parseFloat(cleanData.kms);
                if (!isNaN(kmsNum)) {
                    cleanData.kms = kmsNum;
                } else {
                    delete cleanData.kms;
                }
            }

            if (cleanData.weight === "") {
                delete cleanData.weight;
            } else if (cleanData.weight) {
                const wtNum = parseFloat(cleanData.weight);
                if (!isNaN(wtNum)) {
                    cleanData.weight = wtNum;
                }
            }

            // Remove empty values from other string fields
            const optionalFields = ["brand", "model", "address", "city", "state", "buyNew", "desiredCompany", "desiredModel", "carPhoto", "ownerName"];
            optionalFields.forEach(f => {
                if (cleanData[f] === "") delete cleanData[f];
            });

            const res = await fetch('/api/wizard-lead', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cleanData)
            });
            if (!res.ok) {
                let errMsg = `wizard-lead returned status ${res.status}`;
                try {
                    const errData = await res.json();
                    if (errData && errData.error) errMsg = errData.error;
                } catch (e) { }
                throw new Error(errMsg);
            }
            const ct = res.headers.get("content-type");
            if (!ct || !ct.includes("application/json")) throw new Error("wizard-lead response was not JSON");

            const data = await res.json();
            if (data && data.lead && data.lead._id) {
                localStorage.setItem("kycValuationId", data.lead._id);
            }
        } catch (error) {
            console.error("Failed to save lead data:", error);
            throw error;
        }
    };

    const handleVerifyOtp = async () => {
        if (formData.otp.length !== 6 && formData.otp.length !== 4) return

        setIsVerifying(true)
        try {
            if (isSandboxMode) {
                // Sandbox mode: use phone-otp provider (creates/finds user by phone)
                if (formData.otp !== "000000") {
                    throw new Error("Invalid code. Use 000000 in sandbox mode.")
                }
                const result = await signIn("phone-otp", {
                    phone: "+91" + formData.phone,
                    otp: "000000",
                    name: formData.name || `User ${formData.phone.slice(-4)}`,
                    redirect: false,
                })
                if (result?.error) throw new Error(result.error)
            } else {
                // Production mode: verify with Firebase and sign in via firebase-otp
                if (!confirmationResult) throw new Error("Session expired. Please request a new OTP.")
                const userCredential = await confirmationResult.confirm(formData.otp)
                const idToken = await userCredential.user.getIdToken()
                const result = await signIn("firebase-otp", {
                    idToken,
                    name: formData.name || `User ${formData.phone.slice(-4)}`,
                    redirect: false,
                })
                if (result?.error) throw new Error(result.error || "Authentication failed")
            }

            // Account created/logged in — now save the lead
            await submitLeadData()

            const estimatedValue = serviceType === "scrap" ? (Number(maxTotalBenefit) || 0) : 0;
            trackEvent("otp_verified", {
                service_type: serviceType || "unknown",
                page_path: window.location.pathname,
            });
            if (serviceType === "scrap" || serviceType === "buy") {
                trackEvent("valuation_quote_viewed", {
                    service_type: serviceType,
                    currency: "INR",
                    value: estimatedValue,
                    page_path: window.location.pathname,
                });
            }
            const buyNewChoice =
                serviceType === "scrap" && (formData.buyNew === "yes" || formData.buyNew === "no")
                    ? formData.buyNew
                    : undefined;
            trackEvent("generate_lead", {
                lead_channel: "valuation_wizard",
                service_type: serviceType || "unknown",
                buy_new_choice: buyNewChoice,
                currency: "INR",
                value: estimatedValue,
                page_path: window.location.pathname,
            });

            toast({ title: "✅ Verified!", description: "Welcome to ScrapCentre. Your request has been saved." })
            triggerConfetti(4);
            if (serviceType === "scrap") {
                setMode("scrap-valuation")
            } else if (serviceType === "buy") {
                setMode("buy-valuation")
            } else {
                setMode("success")
            }
        } catch (err: any) {
            console.error("OTP Verification Error:", err)
            trackEvent("valuation_error", {
                error_step: "phone_otp",
                error_reason: "otp_verify_or_submit_failed",
                service_type: serviceType || "unknown",
            })
            toast({
                title: "Verification Failed",
                description: err.message || "Invalid OTP. Please try again.",
                variant: "destructive"
            })
        } finally {
            setIsVerifying(false)
        }
    }


    const slideVariants = {
        enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
        center: { zIndex: 1, x: 0, opacity: 1 },
        exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? 50 : -50, opacity: 0 })
    }

    const heroOffset = fromHero ? 1 : 0 // subtract 1 step when vehicle number is skipped
    const totalSteps = (!serviceType ? 1 : (serviceType === "buy" ? 4 : (serviceType === "scrap" ? 4 - heroOffset : 4)))

    if (mode === "scrap-valuation") {
        const handleEkycNavigate = () => {
            localStorage.setItem("kycFormData", JSON.stringify(formData));
            localStorage.setItem("kycSource", "scrap");
        };

        return (
            <>
                <div id="wizard-recaptcha-container"></div>
                <div className="w-full max-w-5xl mx-auto px-0 sm:px-4 py-3 sm:py-6 lg:py-8">
                    <motion.div
                        initial={{ scale: 0.98, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white border border-slate-200/90 sm:rounded-[1.5rem] p-3.5 sm:p-5 lg:p-7 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] relative overflow-hidden"
                    >
                        {/* Sleek Dark Metallic Top Bezel Accent */}
                        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900" />
                        <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-56 h-3.5 bg-gradient-to-b from-slate-800 to-slate-900 rounded-b-xl border-x border-b border-slate-700/60 shadow-sm" />

                        {/* Subtle Tech Grid Background Pattern */}
                        <div
                            className="absolute inset-0 pointer-events-none opacity-[0.035]"
                            style={{
                                backgroundImage:
                                    "radial-gradient(#0f172a 1px, transparent 1px), linear-gradient(to right, #0f172a 1px, transparent 1px), linear-gradient(to bottom, #0f172a 1px, transparent 1px)",
                                backgroundSize: "24px 24px, 48px 48px, 48px 48px",
                            }}
                        />

                        <div className="relative z-10 pt-2">
                            {/* Header Row */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-50 border border-emerald-200/80 flex items-center justify-center shrink-0 shadow-inner">
                                        <Recycle className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[9px] sm:text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mb-0.5">
                                            {t("evaluationFinalized.tag")}
                                        </p>
                                        <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                                            {t("evaluationFinalized.title")}
                                        </h2>
                                    </div>
                                </div>

                                {/* Dark Metallic Quote ID Pill */}
                                <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-gradient-to-b from-slate-800 to-slate-950 rounded-full shadow-md border border-slate-700/80 self-start sm:self-auto">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse" />
                                    <p className="text-[9px] sm:text-[10px] font-black text-white uppercase tracking-widest">
                                        {t("evaluationFinalized.quoteId", { id: quoteId || "SC-XXXXXX" })}
                                    </p>
                                </div>
                            </div>

                            {/* Main Grid — single col on mobile, 12-col on lg */}
                            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                                {/* Left Column: Gauge Card + Get More Precise Valuation Card (7 cols) */}
                                <div className="lg:col-span-7 flex flex-col justify-between gap-4 sm:gap-5">
                                    {/* 1. Dark Automotive Speedometer Gauge Card */}
                                    <div
                                        ref={scrapBenefitRef}
                                        className="scroll-mt-20 bg-gradient-to-br from-[#192332] via-[#111926] to-[#0a0f18] rounded-2xl p-3 sm:p-5 text-white relative overflow-hidden shadow-xl border border-slate-700/70"
                                    >
                                        {/* Subtle inner ambient light */}
                                        <div className="absolute -top-16 left-1/3 w-64 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                                        <div className="absolute -bottom-16 right-10 w-56 h-40 bg-[#E31E24]/10 rounded-full blur-3xl pointer-events-none" />

                                        {/* Top Row: Speedometer Gauge + Total Potential Benefit */}
                                        <div className="relative z-10 flex flex-row items-center justify-center sm:justify-between gap-3.5 sm:gap-6 pb-0 sm:pb-5">
                                            {/* Automotive Gauge SVG */}
                                            <div className="relative w-28 sm:w-48 h-16 sm:h-28 flex items-end justify-center shrink-0">
                                                <svg viewBox="0 0 220 125" className="w-full h-full overflow-visible">
                                                    <defs>
                                                        <linearGradient id="gaugeArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                                                            <stop offset="0%" stopColor="#34d399" />
                                                            <stop offset="50%" stopColor="#94a3b8" />
                                                            <stop offset="100%" stopColor="#ef4444" />
                                                        </linearGradient>
                                                        <filter id="needleGlow" x="-30%" y="-30%" width="160%" height="160%">
                                                            <feGaussianBlur stdDeviation="2.5" result="blur" />
                                                            <feMerge>
                                                                <feMergeNode in="blur" />
                                                                <feMergeNode in="SourceGraphic" />
                                                            </feMerge>
                                                        </filter>
                                                    </defs>
                                                    {/* Outer metallic rim */}
                                                    <path
                                                        d="M 20 110 A 90 90 0 0 1 200 110"
                                                        fill="none"
                                                        stroke="rgba(148,163,184,0.22)"
                                                        strokeWidth="12"
                                                        strokeLinecap="round"
                                                    />
                                                    {/* Colored progress arc */}
                                                    <path
                                                        d="M 26 110 A 84 84 0 0 1 194 110"
                                                        fill="none"
                                                        stroke="url(#gaugeArcGrad)"
                                                        strokeWidth="5"
                                                        strokeLinecap="round"
                                                        opacity="0.9"
                                                    />
                                                    {/* Inner subtle dial fill */}
                                                    <path
                                                        d="M 42 110 A 68 68 0 0 1 178 110"
                                                        fill="rgba(255,255,255,0.03)"
                                                        stroke="rgba(255,255,255,0.08)"
                                                        strokeWidth="1"
                                                    />
                                                    {/* Gauge tick marks */}
                                                    {Array.from({ length: 13 }).map((_, idx) => {
                                                        const angleDeg = 180 - idx * 15;
                                                        const rad = (angleDeg * Math.PI) / 180;
                                                        const x1 = 110 + 70 * Math.cos(rad);
                                                        const y1 = 110 - 70 * Math.sin(rad);
                                                        const x2 = 110 + (idx % 3 === 0 ? 60 : 64) * Math.cos(rad);
                                                        const y2 = 110 - (idx % 3 === 0 ? 60 : 64) * Math.sin(rad);
                                                        return (
                                                            <line
                                                                key={idx}
                                                                x1={x1}
                                                                y1={y1}
                                                                x2={x2}
                                                                y2={y2}
                                                                stroke={idx >= 9 ? "#f87171" : idx <= 3 ? "#34d399" : "rgba(226,232,240,0.6)"}
                                                                strokeWidth={idx % 3 === 0 ? "2.2" : "1.2"}
                                                                strokeLinecap="round"
                                                            />
                                                        );
                                                    })}
                                                    {/* Animated Red Needle — fluctuates for 2s in sync with count-up, centered at (110, 110) */}
                                                    <g transform="translate(110, 110)">
                                                        <motion.g
                                                            initial={{ rotate: -80 }}
                                                            animate={{ rotate: [-80, 62, -18, 56, 22, 52, 40, 46] }}
                                                            transition={{ duration: 2, ease: "easeInOut" }}
                                                            filter="url(#needleGlow)"
                                                        >
                                                            {/* Invisible symmetric circle ensures exact center pivot at (0,0) */}
                                                            <circle cx="0" cy="0" r="74" fill="none" />
                                                            <polygon points="-3.2,4 3.2,4 0,-74" fill="#E31E24" />
                                                        </motion.g>
                                                    </g>
                                                    {/* Center Hub */}
                                                    <circle cx="110" cy="110" r="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
                                                    <circle cx="110" cy="110" r="3" fill="#E31E24" />
                                                </svg>
                                            </div>

                                            {/* Total Potential Benefit Readout */}
                                            <div className="text-left flex-1">
                                                <p className="text-[10px] sm:text-sm font-semibold text-slate-300 tracking-wide mb-0.5 sm:mb-1">
                                                    {t("evaluationFinalized.totalBenefit")}
                                                </p>
                                                <h3 className="text-2xl sm:text-4xl font-black text-white leading-none tracking-tight tabular-nums">
                                                    ₹{formatCurrency(animatedBenefit)}<span className="text-slate-300">*</span>
                                                </h3>
                                                {formData.buyNew !== "no" && (
                                                    <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                                                        <span>{t("evaluationFinalized.cdCertificate")}:</span>
                                                        <span>
                                                            {formData.buyNew === "yes" && cdDiscount === null ? (
                                                                <Loader2 className="w-3 h-3 animate-spin inline" />
                                                            ) : `+ ₹${formatCurrency(potentialCDDiscount)}`}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Middle Recessed Metrics Grid (Hidden on mobile, visible on sm+) */}
                                        <div className="hidden sm:block relative z-10 rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden">
                                            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
                                                {/* Col 1-2: Scrap Value (Expanded across 2 columns) */}
                                                <div className="sm:col-span-2 p-3 sm:px-4 text-left flex flex-col justify-center">
                                                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                                                        {t("evaluationFinalized.scrapValue")}
                                                    </p>
                                                    <p className="text-sm sm:text-base font-black text-white tracking-tight">
                                                        ₹{formatCurrency(minScrapValue)} - ₹{formatCurrency(maxScrapValue)}
                                                    </p>
                                                </div>

                                                {/* Col 3: Running Car Animation matching dark UI */}
                                                <div className="p-2.5 sm:px-3 flex items-center justify-center relative overflow-hidden">
                                                    <div className="relative w-full max-w-[130px] h-11 flex items-center justify-center overflow-hidden">
                                                        <svg viewBox="0 0 130 44" className="w-full h-full overflow-visible">
                                                            <defs>
                                                                <linearGradient id="runningCarBody" x1="0%" y1="0%" x2="100%" y2="0%">
                                                                    <stop offset="0%" stopColor="#b91c1c" />
                                                                    <stop offset="55%" stopColor="#E31E24" />
                                                                    <stop offset="100%" stopColor="#f43f5e" />
                                                                </linearGradient>
                                                                <linearGradient id="headlightBeam" x1="0%" y1="50%" x2="100%" y2="50%">
                                                                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
                                                                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
                                                                </linearGradient>
                                                            </defs>

                                                            {/* Moving Wind / Speed Lines */}
                                                            <motion.g
                                                                animate={{ x: [14, -22], opacity: [0, 0.7, 0] }}
                                                                transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
                                                            >
                                                                <line x1="8" y1="14" x2="22" y2="14" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
                                                                <line x1="2" y1="21" x2="18" y2="21" stroke="#34d399" strokeWidth="1.2" strokeLinecap="round" />
                                                            </motion.g>

                                                            {/* Animated Car Group (subtle engine/suspension bounce) */}
                                                            <motion.g
                                                                animate={{ y: [0, -1.2, 0] }}
                                                                transition={{ duration: 0.42, repeat: Infinity, ease: "easeInOut" }}
                                                            >
                                                                {/* Headlight Beam */}
                                                                <polygon points="99,24 128,17 128,31" fill="url(#headlightBeam)" />

                                                                {/* Car Lower Body */}
                                                                <path
                                                                    d="M 26 29 L 26 21 C 26 19 28 18 31 17 L 41 16 L 52 9 C 54 7.5 57 7 60 7 L 75 7 C 79 7 82 9 85 13 L 91 17 L 99 18.5 C 101.5 19 103 21 103 23.5 L 103 28.5 C 103 29.8 101.8 30.5 100 30.5 L 28 30.5 C 26.8 30.5 26 29.8 26 29 Z"
                                                                    fill="url(#runningCarBody)"
                                                                />

                                                                {/* Cabin Windows */}
                                                                <path
                                                                    d="M 45 16 L 53 10.5 C 54.5 9.6 56.5 9.2 59 9.2 L 64 9.2 L 64 16 Z"
                                                                    fill="#0f172a"
                                                                    opacity="0.88"
                                                                />
                                                                <path
                                                                    d="M 66.5 9.2 L 74.5 9.2 C 77.5 9.2 79.8 10.6 82 13.5 L 84.5 16 L 66.5 16 Z"
                                                                    fill="#1e293b"
                                                                    opacity="0.9"
                                                                />

                                                                {/* Sleek Body Accent Line */}
                                                                <line x1="32" y1="22" x2="96" y2="22" stroke="rgba(255,255,255,0.28)" strokeWidth="1" strokeLinecap="round" />

                                                                {/* Headlight & Taillight */}
                                                                <rect x="99" y="21.5" width="3.5" height="2.4" rx="1" fill="#fef08a" />
                                                                <rect x="26" y="20.5" width="2.5" height="3" rx="0.8" fill="#fb7185" />
                                                            </motion.g>

                                                            {/* Rear Wheel (spinning) */}
                                                            <g transform="translate(42, 30.5)">
                                                                <circle cx="0" cy="0" r="6.2" fill="#090d16" stroke="#475569" strokeWidth="1.4" />
                                                                <motion.g
                                                                    animate={{ rotate: 360 }}
                                                                    transition={{ duration: 0.55, repeat: Infinity, ease: "linear" }}
                                                                >
                                                                    <circle cx="0" cy="0" r="3.4" fill="none" stroke="#94a3b8" strokeWidth="0.9" />
                                                                    <line x1="-3" y1="0" x2="3" y2="0" stroke="#e2e8f0" strokeWidth="1" />
                                                                    <line x1="0" y1="-3" x2="0" y2="3" stroke="#e2e8f0" strokeWidth="1" />
                                                                </motion.g>
                                                            </g>

                                                            {/* Front Wheel (spinning) */}
                                                            <g transform="translate(86, 30.5)">
                                                                <circle cx="0" cy="0" r="6.2" fill="#090d16" stroke="#475569" strokeWidth="1.4" />
                                                                <motion.g
                                                                    animate={{ rotate: 360 }}
                                                                    transition={{ duration: 0.55, repeat: Infinity, ease: "linear" }}
                                                                >
                                                                    <circle cx="0" cy="0" r="3.4" fill="none" stroke="#94a3b8" strokeWidth="0.9" />
                                                                    <line x1="-3" y1="0" x2="3" y2="0" stroke="#e2e8f0" strokeWidth="1" />
                                                                    <line x1="0" y1="-3" x2="0" y2="3" stroke="#e2e8f0" strokeWidth="1" />
                                                                </motion.g>
                                                            </g>

                                                            {/* Moving Road Strip */}
                                                            <line x1="0" y1="38.5" x2="130" y2="38.5" stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
                                                            <motion.g
                                                                animate={{ x: [0, -26] }}
                                                                transition={{ duration: 0.45, repeat: Infinity, ease: "linear" }}
                                                            >
                                                                <line x1="6" y1="38.5" x2="18" y2="38.5" stroke="#34d399" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
                                                                <line x1="32" y1="38.5" x2="44" y2="38.5" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
                                                                <line x1="58" y1="38.5" x2="70" y2="38.5" stroke="#34d399" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
                                                                <line x1="84" y1="38.5" x2="96" y2="38.5" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
                                                                <line x1="110" y1="38.5" x2="122" y2="38.5" stroke="#34d399" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
                                                                <line x1="136" y1="38.5" x2="148" y2="38.5" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
                                                            </motion.g>
                                                        </svg>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Bottom Calculation Notes Strip */}
                                            <div className="border-t border-white/10 px-3 py-2.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-left bg-black/20">
                                                <span className="text-[10px] font-bold text-slate-300 shrink-0">
                                                    Calculation Notes
                                                </span>
                                                <p className="text-[10px] text-slate-400 leading-snug">
                                                    {formData.buyNew === "no"
                                                        ? t("evaluationFinalized.disclaimerNoBuy", { weight: weightNum })
                                                        : t("evaluationFinalized.disclaimerBuy", { weight: weightNum })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. Get More Precise Valuation Action Card (Desktop only — mobile CTA is below Benefit Summary) */}
                                    <div className="hidden sm:block bg-white border border-slate-200/90 rounded-2xl p-5 shadow-[0_6px_24px_rgba(15,23,42,0.06)]">
                                        <h3 className="hidden sm:block text-sm sm:text-base font-black text-slate-900 text-center mb-3.5 tracking-tight">
                                            Get More Precise Valuation
                                        </h3>

                                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
                                            {/* Left: Upload RC/Photos (Desktop only) */}
                                            <a
                                                href="/ekyc"
                                                onClick={handleEkycNavigate}
                                                className="hidden sm:flex sm:col-span-3 flex-col items-center justify-center text-center px-3 py-3 rounded-xl bg-slate-50/70 hover:bg-red-50/60 border border-slate-200/90 hover:border-[#E31E24]/50 text-slate-800 hover:text-[#E31E24] font-bold text-xs leading-snug transition-all duration-200 shadow-2xs"
                                            >
                                                <span>Upload</span>
                                                <span>RC/Photos</span>
                                            </a>

                                            {/* Center: Main Red CTA Button with Camera Icon & Blinking Effect */}
                                            <motion.a
                                                href="/ekyc"
                                                onClick={handleEkycNavigate}
                                                animate={{
                                                    boxShadow: [
                                                        "inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -3px 0 rgba(0,0,0,0.2), 0 0 0 0px rgba(227,30,36,0), 0 8px 18px rgba(227,30,36,0.28)",
                                                        "inset 0 1.5px 0 rgba(255,255,255,0.5), inset 0 -3px 0 rgba(0,0,0,0.2), 0 0 0 5px rgba(227,30,36,0.22), 0 12px 26px rgba(227,30,36,0.48)",
                                                        "inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -3px 0 rgba(0,0,0,0.2), 0 0 0 0px rgba(227,30,36,0), 0 8px 18px rgba(227,30,36,0.28)",
                                                    ],
                                                    filter: ["brightness(1)", "brightness(1.12)", "brightness(1)"],
                                                }}
                                                transition={{
                                                    duration: 1.5,
                                                    repeat: Infinity,
                                                    ease: "easeInOut",
                                                }}
                                                className="sm:col-span-6 flex items-center justify-center gap-3 px-5 py-3.5 bg-gradient-to-r from-[#D93829] via-[#E31E24] to-[#C81E24] hover:from-[#c92d1f] hover:to-[#b0161c] text-white font-black rounded-xl border border-red-700/30 transition-transform duration-200 ease-out uppercase tracking-wider text-xs sm:text-[13px] relative overflow-hidden group hover:scale-[1.02] hover:-translate-y-0.5 active:scale-[0.97]"
                                            >
                                                <span className="relative z-10 text-center leading-tight">
                                                    GET MORE PRECISE<br className="hidden sm:inline" /> VALUATION
                                                </span>
                                                <Camera className="w-5 h-5 shrink-0 relative z-10 text-white/95 group-hover:scale-110 transition-transform" />
                                            </motion.a>

                                            {/* Right: Schedule Inspection (Desktop only) */}
                                            <a
                                                href="/ekyc"
                                                onClick={handleEkycNavigate}
                                                className="hidden sm:flex sm:col-span-3 flex-col items-center justify-center text-center px-3 py-3 rounded-xl bg-slate-50/70 hover:bg-red-50/60 border border-slate-200/90 hover:border-[#E31E24]/50 text-slate-800 hover:text-[#E31E24] font-bold text-xs leading-snug transition-all duration-200 shadow-2xs"
                                            >
                                                <span>Schedule</span>
                                                <span>Inspection</span>
                                            </a>
                                        </div>
                                    </div>

                                    {/* Concise Bottom Footnote (Desktop only) */}
                                    <p className="hidden sm:block text-[10px] sm:text-[11px] text-slate-400 text-center leading-relaxed px-2">
                                        {formData.buyNew === "no"
                                            ? "*Our team will assist you in getting the best scrap value, Dealer OEM Discount, Green Finance Savings, and Green Insurance Savings."
                                            : "*Our team will assist you in getting the best scrap value, CD Certificate benefit, and partner savings."}
                                    </p>
                                </div>

                                {/* Right Column: Benefit Summary & Details Card (5 cols) */}
                                <div className="lg:col-span-5">
                                    <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 md:p-6 flex flex-col justify-between shadow-[0_8px_30px_rgba(15,23,42,0.06)] h-full text-left">
                                        <div className="space-y-4">
                                            {/* Card Title & Vehicle Info */}
                                            <div>
                                                <h4 className="text-slate-900 font-black text-base tracking-tight mb-2.5">
                                                    Benefit Summary &amp; Details
                                                </h4>
                                                <p className="hidden sm:block text-xs font-bold text-slate-700 mb-1.5">Vehicle Info</p>
                                                <p className="text-xs sm:text-[13px] font-black text-slate-900 leading-snug mb-3">
                                                    {formData.brand || "Hyundai Motor India Ltd"} {formData.model || "Santro XG"} ({formData.year || "2005"})
                                                </p>

                                                <div className="space-y-2 text-xs">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-slate-500 font-medium">Unladen Weight</span>
                                                        <span className="text-slate-900 font-extrabold">{weightNum} kg</span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-slate-500 font-medium">Base Rate</span>
                                                        <span className="text-slate-900 font-extrabold">₹{ratePerKg}/kg</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Divider */}
                                            <div className="border-t border-slate-100" />

                                            {/* Detailed Value Breakdown */}
                                            <div>
                                                <p className="text-xs font-black text-slate-900 mb-3">Detailed Value Breakdown</p>
                                                <div className="space-y-2.5 text-xs">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-slate-600 font-medium">Scrap Value Estimate (Average)</span>
                                                        <span className="text-slate-900 font-extrabold">₹{formatCurrency(averageScrapValue)}</span>
                                                    </div>

                                                    {formData.buyNew !== "no" && (
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-emerald-600 font-bold">CD Certificate Advantage</span>
                                                            <span className="text-emerald-600 font-extrabold">+ ₹{formatCurrency(potentialCDDiscount)}</span>
                                                        </div>
                                                    )}

                                                    <div className="flex justify-between items-center">
                                                        <span className="text-slate-600 font-medium">Dealer OEM Discount</span>
                                                        <span className="text-slate-900 font-extrabold">+ ₹{formatCurrency(dealerOemDiscount)}</span>
                                                    </div>

                                                    <div className="flex justify-between items-center">
                                                        <span className="text-slate-600 font-medium">Green Finance Savings</span>
                                                        <span className="text-slate-900 font-extrabold">+ ₹{formatCurrency(greenFinanceSavings)}</span>
                                                    </div>

                                                    <div className="flex justify-between items-center">
                                                        <span className="text-slate-600 font-medium">Green Insurance Savings</span>
                                                        <span className="text-slate-900 font-extrabold">+ ₹{formatCurrency(greenInsuranceSavings)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Grand Total Benefit Dark Pill */}
                                            <div className="bg-gradient-to-r from-[#0e1522] to-[#162032] rounded-2xl p-4 text-white flex items-center justify-between shadow-lg border border-slate-800 mt-2">
                                                <div>
                                                    <p className="text-[8.5px] sm:text-[9px] font-black text-emerald-400 uppercase tracking-wider mb-0.5">
                                                        GRAND TOTAL BENEFIT
                                                    </p>
                                                    <p className="text-[10px] text-slate-300 font-medium">
                                                        {formData.buyNew === "no" ? "Scrap + Partner Savings" : "Scrap + CD + Partner Savings"}
                                                    </p>
                                                </div>
                                                <span className="text-xl sm:text-2xl font-black text-white">
                                                    ₹{formatCurrency(grandTotalBenefit)}
                                                </span>
                                            </div>
                                            {/* Mobile-only Blinking GET MORE PRECISE VALUATION CTA Button (below Grand Total Benefit, above disclaimer) */}
                                            <div className="sm:hidden pt-1">
                                                <motion.a
                                                    href="/ekyc"
                                                    onClick={handleEkycNavigate}
                                                    animate={{
                                                        boxShadow: [
                                                            "inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -3px 0 rgba(0,0,0,0.2), 0 0 0 0px rgba(227,30,36,0), 0 8px 18px rgba(227,30,36,0.28)",
                                                            "inset 0 1.5px 0 rgba(255,255,255,0.5), inset 0 -3px 0 rgba(0,0,0,0.2), 0 0 0 5px rgba(227,30,36,0.22), 0 12px 26px rgba(227,30,36,0.48)",
                                                            "inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -3px 0 rgba(0,0,0,0.2), 0 0 0 0px rgba(227,30,36,0), 0 8px 18px rgba(227,30,36,0.28)",
                                                        ],
                                                        filter: ["brightness(1)", "brightness(1.12)", "brightness(1)"],
                                                    }}
                                                    transition={{
                                                        duration: 1.5,
                                                        repeat: Infinity,
                                                        ease: "easeInOut",
                                                    }}
                                                    className="w-full flex items-center justify-center gap-3 px-5 py-3.5 bg-gradient-to-r from-[#D93829] via-[#E31E24] to-[#C81E24] hover:from-[#c92d1f] hover:to-[#b0161c] text-white font-black rounded-xl border border-red-700/30 transition-transform duration-200 ease-out uppercase tracking-wider text-xs relative overflow-hidden group active:scale-[0.97]"
                                                >
                                                    <span className="relative z-10 text-center leading-tight">
                                                        GET MORE PRECISE VALUATION
                                                    </span>
                                                    <Camera className="w-5 h-5 shrink-0 relative z-10 text-white/95" />
                                                </motion.a>
                                            </div>
                                        </div>

                                        {/* Footer Disclaimer */}
                                        <p className="text-slate-400 text-[10px] italic mt-4 text-center leading-normal">
                                            {formData.buyNew === "no"
                                                ? "*Our team will assist you in getting the best scrap value and partner savings."
                                                : "*Our team will assist you for getting best value of your CD Certificate."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </>
        )
    }

    if (mode === "buy-valuation") {
        return (
            <>
                <div id="wizard-recaptcha-container"></div>
                <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 py-2 sm:py-3 lg:py-4">
                    <motion.div
                        initial={{ scale: 0.98, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white border-x-0 sm:border-x border-y border-slate-100 sm:rounded-2xl p-3 sm:p-4 lg:p-5 shadow-none sm:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.06)] relative overflow-hidden"
                    >
                        {/* Accent top line */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-[#E31E24] to-emerald-500" />

                        <div className="relative z-10">
                            {/* Header Row */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3 sm:mb-3.5 pb-2.5 sm:pb-3 border-b border-slate-100">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 bg-red-50 rounded-xl flex items-center justify-center shrink-0 shadow-inner overflow-hidden p-1 relative border border-red-100/60">
                                        <Car className="w-4 h-4 sm:w-5 sm:h-5 text-[#E31E24]" />
                                        {BRAND_LOGOS[formData.desiredCompany] && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-red-50 p-2">
                                                <BrandLogo brand={formData.desiredCompany} className="w-full h-full" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-[8px] sm:text-[9px] font-black text-[#E31E24] uppercase tracking-[0.18em] mb-0.5 flex items-center gap-1">
                                            <Sparkles className="w-2.5 h-2.5 text-[#E31E24]" />
                                            {t("buyEvaluationFinalized.tag")}
                                        </p>
                                        <h2 className="text-base sm:text-lg md:text-xl font-black text-slate-900 tracking-tight leading-tight">
                                            {formData.desiredCompany || "Vehicle"} {formData.desiredModel || "Valuation"}
                                        </h2>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 self-start sm:self-auto">
                                    <div className="px-2.5 sm:px-3 py-1 bg-slate-950 rounded-full shadow-sm border border-slate-800 flex items-center">
                                        <p className="text-[7.5px] sm:text-[8px] font-black text-white uppercase tracking-widest">{t("buyEvaluationFinalized.quoteId", { id: quoteId || "SC-XXXXXX" })}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Main Grid — single col on mobile, 12-col on lg */}
                            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5">
                                {/* Left Column: Highlight Banner & Benefit Cards (7 cols) */}
                                <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
                                    {/* Total Potential Benefit Box */}
                                    <div className="bg-gradient-to-br from-[#0c1622] via-[#122333] to-[#0a1420] rounded-xl sm:rounded-2xl p-3 sm:p-4 text-white relative overflow-hidden shadow-lg border border-slate-800">
                                        {/* Subtle ambient light glow */}
                                        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                                        <div className="absolute bottom-0 left-0 w-40 h-40 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

                                        <p className="text-[7.5px] sm:text-[8px] font-black text-emerald-400 uppercase tracking-[0.16em] mb-1 flex items-center gap-1.5">
                                            <Zap className="w-3 h-3 fill-emerald-400 text-emerald-400" />
                                            {t("buyEvaluationFinalized.totalSavings")}
                                        </p>

                                        <div className="relative z-10">
                                            <div className="flex flex-wrap items-baseline gap-2 mb-1">
                                                <h3 className="text-xl sm:text-2xl md:text-[1.65rem] font-extrabold text-white leading-none tracking-tight text-emerald-400">
                                                    {isFetchingPrice ? (
                                                        <Loader2 className="w-6 h-6 animate-spin inline text-emerald-400" />
                                                    ) : (
                                                        t("buyEvaluationFinalized.saveUpTo", { amount: formatCurrency(buyTotalSavings) })
                                                    )}
                                                </h3>
                                            </div>

                                            <p className="text-slate-300 text-[9.5px] sm:text-[11px] mb-2 font-medium">
                                                Effective on-road price drops from{" "}
                                                <span className="line-through text-slate-400 font-bold">₹{formatCurrency(buyStandardOnRoad)}</span>{" "}
                                                to{" "}
                                                <span className="text-white font-black underline decoration-emerald-400 decoration-2">
                                                    ₹{formatCurrency(buyFinalEffectivePrice)}*
                                                </span>
                                            </p>

                                            {/* Breakdown Mini-Tiles */}
                                            <div className="grid grid-cols-2 gap-2 mb-2">
                                                <div className="border border-white/10 bg-white/[0.04] backdrop-blur-sm rounded-lg p-2">
                                                    <p className="text-[7px] sm:text-[7.5px] font-bold text-slate-400 uppercase tracking-wider">{t("buyEvaluationFinalized.standardOnRoad")}</p>
                                                    <p className="text-[11px] sm:text-xs font-black text-white mt-0.5">₹{formatCurrency(buyStandardOnRoad)}</p>
                                                </div>
                                                <div className="border border-emerald-500/20 bg-emerald-500/[0.06] backdrop-blur-sm rounded-lg p-2">
                                                    <p className="text-[7px] sm:text-[7.5px] font-bold text-emerald-400 uppercase tracking-wider">{t("buyEvaluationFinalized.effectivePrice")}</p>
                                                    <p className="text-[11px] sm:text-xs font-black text-emerald-400 mt-0.5">
                                                        ₹{formatCurrency(buyFinalEffectivePrice)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-1 items-center mb-1">
                                                <span className="inline-block px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[6.5px] sm:text-[7px] font-bold rounded-full tracking-wider uppercase">
                                                    ✓ 25% ROAD TAX CD WAIVER
                                                </span>
                                                <span className="inline-block px-2 py-0.5 bg-white/10 border border-white/10 text-slate-200 text-[6.5px] sm:text-[7px] font-bold rounded-full tracking-wider uppercase">
                                                    ✓ OEM DEALER BONUS
                                                </span>
                                            </div>

                                            <p className="text-slate-400 text-[7px] sm:text-[7.5px] leading-tight italic mt-0.5">
                                                {t("buyEvaluationFinalized.disclaimer")}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Primary Desktop Action Button */}
                                    <div className="hidden lg:block pt-0.5 relative z-10">
                                        <div className="absolute inset-x-0 bottom-0 top-1 bg-[#E31E24]/20 blur-md rounded-xl animate-[pulse_2.5s_infinite] -z-10 pointer-events-none" />
                                        <a
                                            href="tel:+919839447733"
                                            className="w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#E31E24] via-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-black rounded-xl border border-red-600/30 hover:border-white/60 transition-all duration-200 ease-out uppercase tracking-widest text-xs sm:text-[13px] relative overflow-hidden group hover:scale-[1.01] active:scale-[0.98] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),_0_6px_14px_rgba(227,30,36,0.25)]"
                                        >
                                            <Phone className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                                            <span className="relative z-10">
                                                {t("buyEvaluationFinalized.claimDiscountBtn")}
                                            </span>
                                        </a>
                                    </div>

                                    {/* 2x2 Grid of Benefit Cards */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {/* Card 1: CD Certificate Advantage */}
                                        <div className="bg-[#f0fdf4] border border-emerald-200 rounded-xl p-2 sm:p-2.5 relative shadow-sm hover:shadow-md transition-all">
                                            <div className="flex items-center justify-between">
                                                <p className="text-[7.5px] sm:text-[8px] font-black text-emerald-800 uppercase tracking-wider">CD CERTIFICATE BENEFIT</p>
                                                <span className="text-[6.5px] sm:text-[7px] font-black bg-emerald-100 text-emerald-800 px-1 py-0.5 rounded">25% TAX WAIVER</span>
                                            </div>
                                            <p className="text-sm sm:text-[15px] font-black text-emerald-700 mt-0.5">
                                                - ₹{formatCurrency(calculatedCdDiscount)}
                                            </p>
                                            <p className="text-[7.5px] sm:text-[8px] text-emerald-900/80 font-medium mt-0.5 leading-tight">
                                                {t("buyEvaluationFinalized.cdExemptionSubtitle")}
                                            </p>
                                        </div>

                                        {/* Card 2: Dealer OEM Discount */}
                                        <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-2 sm:p-2.5 relative shadow-sm hover:shadow-md transition-all">
                                            <div className="flex items-center justify-between">
                                                <p className="text-[7.5px] sm:text-[8px] font-black text-slate-500 uppercase tracking-wider">DEALER OEM BONUS</p>
                                                <span className="text-[6.5px] sm:text-[7px] font-black bg-slate-200 text-slate-700 px-1 py-0.5 rounded">EXCHANGE</span>
                                            </div>
                                            <p className="text-sm sm:text-[15px] font-black text-slate-800 mt-0.5">
                                                - ₹{formatCurrency(buyDealerOemDiscount)}
                                            </p>
                                            <p className="text-[7.5px] sm:text-[8px] text-slate-500 font-medium mt-0.5 leading-tight">
                                                {t("buyEvaluationFinalized.dealerBonusSubtitle")}
                                            </p>
                                        </div>

                                        {/* Card 3: Green Auto Finance */}
                                        <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-2 sm:p-2.5 relative shadow-sm hover:shadow-md transition-all">
                                            <div className="flex items-center justify-between">
                                                <p className="text-[7.5px] sm:text-[8px] font-black text-slate-500 uppercase tracking-wider">GREEN AUTO FINANCE</p>
                                                <span className="text-[6.5px] sm:text-[7px] font-black bg-blue-50 text-blue-700 px-1 py-0.5 rounded">LOAN SAVINGS</span>
                                            </div>
                                            <p className="text-sm sm:text-[15px] font-black text-slate-800 mt-0.5">
                                                - ₹{formatCurrency(buyGreenFinanceSavings)}
                                            </p>
                                            <p className="text-[7.5px] sm:text-[8px] text-slate-500 font-medium mt-0.5 leading-tight">
                                                {t("buyEvaluationFinalized.greenFinanceSubtitle")}
                                            </p>
                                        </div>

                                        {/* Card 4: Green Motor Insurance */}
                                        <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-2 sm:p-2.5 relative shadow-sm hover:shadow-md transition-all">
                                            <div className="flex items-center justify-between">
                                                <p className="text-[7.5px] sm:text-[8px] font-black text-slate-500 uppercase tracking-wider">GREEN INSURANCE</p>
                                                <span className="text-[6.5px] sm:text-[7px] font-black bg-indigo-50 text-indigo-700 px-1 py-0.5 rounded">REBATE</span>
                                            </div>
                                            <p className="text-sm sm:text-[15px] font-black text-slate-800 mt-0.5">
                                                - ₹{formatCurrency(buyGreenInsuranceSavings)}
                                            </p>
                                            <p className="text-[7.5px] sm:text-[8px] text-slate-500 font-medium mt-0.5 leading-tight">
                                                {t("buyEvaluationFinalized.greenInsuranceSubtitle")}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Invoice Benefit Summary Receipt (5 cols) */}
                                <div className="lg:col-span-5">
                                    <div className="bg-[#f8fafc] border border-slate-200/80 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 md:p-4 flex flex-col justify-between shadow-inner h-full">
                                        <div className="space-y-2 sm:space-y-2.5">
                                            {/* Invoice Header */}
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <p className="text-[7.5px] sm:text-[8px] font-black text-slate-400 uppercase tracking-wider mb-0.5">EST. INVOICE</p>
                                                    <h4 className="text-slate-900 font-black text-xs sm:text-[13px] leading-tight uppercase tracking-tight">BENEFIT SUMMARY RECEIPT</h4>
                                                </div>
                                                <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[7.5px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">CD-DISCOUNTED</span>
                                            </div>

                                            {/* Dotted Divider */}
                                            <div className="border-t border-dashed border-slate-300 my-2 sm:my-2.5" />

                                            {/* Row: DESIRED NEW VEHICLE */}
                                            <div className="flex justify-between items-start gap-3 text-xs">
                                                <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px] sm:text-[9px]">NEW VEHICLE</span>
                                                <span className="text-slate-900 font-black text-right uppercase max-w-[180px] leading-tight text-[10px] sm:text-[11px]">
                                                    {formData.desiredCompany || "NEW VEHICLE"} {formData.desiredModel}
                                                </span>
                                            </div>

                                            {/* Row: EX-SHOWROOM BASE PRICE */}
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px] sm:text-[9px]">EX-SHOWROOM (EST)</span>
                                                <span className="text-slate-900 font-black text-[10px] sm:text-[11px]">
                                                    {isFetchingPrice ? <Loader2 className="w-3 h-3 animate-spin inline" /> : `₹${formatCurrency(calculatedNewCarPrice)}`}
                                                </span>
                                            </div>

                                            {/* Row: ROAD TAX & REGISTRATION */}
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px] sm:text-[9px]">ROAD TAX & REG (10%)</span>
                                                <span className="text-slate-900 font-black text-[10px] sm:text-[11px]">
                                                    + ₹{formatCurrency(calculatedRegFee)}
                                                </span>
                                            </div>

                                            {/* Row: STANDARD ON-ROAD ESTIMATE */}
                                            <div className="flex justify-between items-center text-xs py-1 px-2 bg-slate-100 rounded-lg">
                                                <span className="text-slate-600 font-extrabold uppercase tracking-wider text-[7.5px] sm:text-[8px]">STANDARD ON-ROAD</span>
                                                <span className="text-slate-900 font-black text-[10px] sm:text-[11px]">₹{formatCurrency(buyStandardOnRoad)}</span>
                                            </div>

                                            {/* Solid Divider */}
                                            <div className="border-t border-slate-200 my-1.5 sm:my-2" />

                                            {/* Deductions Items */}
                                            <div className="space-y-1.5 sm:space-y-2">
                                                <div className="flex justify-between items-center text-xs">
                                                    <span className="text-emerald-700 font-bold text-[10px] sm:text-[11px]">CD Road Tax Concession (25%)</span>
                                                    <span className="text-emerald-600 font-extrabold text-[10px] sm:text-[11px]">- ₹{formatCurrency(calculatedCdDiscount)}</span>
                                                </div>

                                                <div className="flex justify-between items-center text-xs">
                                                    <span className="text-slate-600 font-medium text-[10px] sm:text-[11px]">Dealer OEM Scrappage Bonus</span>
                                                    <span className="text-slate-900 font-extrabold text-[10px] sm:text-[11px]">- ₹{formatCurrency(buyDealerOemDiscount)}</span>
                                                </div>

                                                <div className="flex justify-between items-center text-xs">
                                                    <span className="text-slate-600 font-medium text-[10px] sm:text-[11px]">Green Finance Subsidy</span>
                                                    <span className="text-slate-900 font-extrabold text-[10px] sm:text-[11px]">- ₹{formatCurrency(buyGreenFinanceSavings)}</span>
                                                </div>

                                                <div className="flex justify-between items-center text-xs">
                                                    <span className="text-slate-600 font-medium text-[10px] sm:text-[11px]">Green Insurance Concession</span>
                                                    <span className="text-slate-900 font-extrabold text-[10px] sm:text-[11px]">- ₹{formatCurrency(buyGreenInsuranceSavings)}</span>
                                                </div>
                                            </div>

                                            {/* Dashed Divider */}
                                            <div className="border-t border-dashed border-slate-300 my-2 sm:my-2.5" />

                                            {/* Grand Total Card */}
                                            <div className="bg-[#0f172a] rounded-xl p-2.5 sm:p-3 text-white shadow-md border border-slate-800 space-y-1.5">
                                                <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">TOTAL SAVINGS</span>
                                                    <span className="text-xs sm:text-[13px] font-black text-emerald-400">Save ₹{formatCurrency(buyTotalSavings)}</span>
                                                </div>
                                                <div className="flex items-center justify-between pt-0.5">
                                                    <div>
                                                        <p className="text-[7.5px] sm:text-[8px] font-black text-slate-300 uppercase tracking-wider mb-0.5">FINAL EFFECTIVE PRICE</p>
                                                        <p className="text-[7px] text-slate-400">With CD + Partner Benefits</p>
                                                    </div>
                                                    <span className="text-base sm:text-lg font-black text-white">₹{formatCurrency(buyFinalEffectivePrice)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* eKYC Lock Button */}
                                        <div className="pt-3 space-y-1.5">
                                            <a
                                                href="/ekyc"
                                                onClick={() => {
                                                    localStorage.setItem("kycFormData", JSON.stringify(formData));
                                                    localStorage.setItem("kycSource", "buy");
                                                }}
                                                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#E31E24] text-white font-black rounded-xl shadow-md hover:bg-red-600 transition-all uppercase tracking-widest text-[9.5px]"
                                            >
                                                {t("buyEvaluationFinalized.lockOfferBtn")}
                                                <ArrowRight className="w-3 h-3" />
                                            </a>

                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCdDiscount(null);
                                                        setNewCarPrice(null);
                                                        setRegistrationFee(null);
                                                        setStep(0);
                                                        setMode("wizard");
                                                    }}
                                                    className="w-1/2 py-1.5 border border-slate-200 text-slate-600 hover:text-slate-900 font-bold rounded-xl hover:bg-slate-50 transition-all uppercase tracking-wider text-[8px]"
                                                >
                                                    {t("buyEvaluationFinalized.recalculateBtn")}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setServiceType("");
                                                        setStep(0);
                                                        setMode("wizard");
                                                    }}
                                                    className="w-1/2 py-1.5 border border-slate-200 text-slate-600 hover:text-slate-900 font-bold rounded-xl hover:bg-slate-50 transition-all uppercase tracking-wider text-[8px]"
                                                >
                                                    {t("buyEvaluationFinalized.backHomeBtn")}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Mobile action button at bottom */}
                            <div className="lg:hidden pt-2.5 space-y-2 relative z-10">
                                <div className="absolute inset-x-0 bottom-0 top-1 bg-[#E31E24]/20 blur-md rounded-xl animate-[pulse_2.5s_infinite] -z-10 pointer-events-none" />
                                <a
                                    href="tel:+919839447733"
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#E31E24] via-red-500 to-rose-600 text-white font-black rounded-xl border border-red-600/30 uppercase tracking-widest text-[11px] relative overflow-hidden shadow-lg"
                                >
                                    <Phone className="w-3.5 h-3.5" />
                                    <span>{t("buyEvaluationFinalized.claimDiscountBtn")}</span>
                                </a>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </>
        )
    }

    if (mode === "success") {
        return (
            <>
                <div id="wizard-recaptcha-container"></div>
                <div className="w-full max-w-2xl mx-auto px-4 py-6">
                    <motion.div
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="bg-white border border-slate-200 rounded-[1rem] p-6 text-center shadow-2xl relative overflow-hidden"
                    >
                        {/* Top accent bar */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#E31E24] to-red-400" />

                        {/* Decorative background circles */}
                        <div className="absolute -top-16 -right-16 w-40 h-40 bg-red-50 rounded-full opacity-60" />
                        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-red-50 rounded-full opacity-60" />

                        <div className="relative z-10">
                            {/* Icon */}
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
                                className="w-16 h-16 bg-gradient-to-br from-red-50 to-red-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-red-100"
                            >
                                <CheckCircle className="w-8 h-8 text-[#E31E24]" />
                            </motion.div>

                            {/* Headline */}
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                                <p className="text-[9px] font-bold text-[#E31E24] uppercase tracking-[0.2em] mb-1.5">
                                    {t("success.title")}
                                </p>
                                <h2 className="text-2xl lg:text-3xl font-black text-slate-900 mb-2 tracking-tight leading-tight">
                                    Congratulations!
                                </h2>
                                <p className="text-slate-500 text-[11px] font-medium max-w-sm mx-auto leading-relaxed mb-4">
                                    {t("success.subtitle")}
                                </p>
                            </motion.div>

                            {/* Divider */}
                            <div className="w-full h-px bg-slate-100 mb-5" />

                            {/* eKYC CTA or Expert Talk */}
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="space-y-3">
                                {serviceType === "buy" ? (
                                    <>
                                        <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-3 text-left mb-4">
                                            <p className="text-blue-800 text-[9px] font-bold uppercase tracking-wider mb-0.5">🤝 Expert Support</p>
                                            <p className="text-blue-700 text-[10px] font-medium leading-relaxed">Rest assured, our dealership experts will reach out to you <span className="font-bold text-blue-900 italic underline">ASAP</span> to assist with your new purchase and exchange benefits.</p>
                                        </div>

                                        <a
                                            href="/contact"
                                            className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-white font-black rounded-xl shadow-lg hover:bg-slate-800 transition-all uppercase tracking-widest text-[10px] group"
                                        >
                                            Talk to our Experts
                                            <Phone className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                                        </a>
                                    </>
                                ) : (
                                    <>
                                        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 text-left mb-4">
                                            <p className="text-amber-800 text-[9px] font-bold uppercase tracking-wider mb-0.5">{t("success.speedUp")}</p>
                                            <p className="text-amber-700 text-[10px] font-medium">{t("success.speedUpDesc")}</p>
                                        </div>

                                        <a
                                            href="/ekyc"
                                            onClick={() => {
                                                localStorage.setItem("kycFormData", JSON.stringify(formData));
                                                localStorage.setItem("kycSource", serviceType);
                                            }}
                                            className="w-full flex items-center justify-center gap-2 py-3 bg-[#E31E24] text-white font-black rounded-xl shadow-lg shadow-red-500/25 hover:bg-red-600 transition-all uppercase tracking-widest text-[10px] group"
                                        >
                                            {t("success.completeEkyc")}
                                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                        </a>
                                    </>
                                )}

                                <button
                                    onClick={() => {
                                        setServiceType("")
                                        setStep(0)
                                        setMode("wizard")
                                    }}
                                    className="w-full py-2.5 border border-slate-200 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-all uppercase tracking-widest text-[9px]"
                                >
                                    {t("success.backHome")}
                                </button>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </>
        )
    }

    return (
        <>
            <div id="wizard-recaptcha-container"></div>

            {/* Mobile-only Top Browser-Style 5-Second OTP Auto-Fill Prompt (Only Yes button) */}
            {typeof document !== "undefined" && createPortal(
                <AnimatePresence>
                    {isMobileDevice && otpSent && showTopOtpBanner && (
                        <motion.div
                            initial={{ opacity: 0, y: -40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -40 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed top-3 left-1/2 -translate-x-1/2 z-[9999] w-[92%] max-w-sm bg-slate-950/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-slate-700/80 overflow-hidden"
                        >
                            <div className="px-4 py-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-xl bg-[#E31E24]/20 border border-[#E31E24]/40 text-[#E31E24] flex items-center justify-center shrink-0">
                                        <Smartphone className="w-4 h-4" />
                                    </div>
                                    <div className="text-left min-w-0">
                                        <p className="text-xs font-extrabold text-white leading-tight">
                                            Auto-fill OTP from SMS?
                                        </p>
                                        <p className="text-[10px] text-slate-300 font-medium leading-tight mt-0.5">
                                            Tap Yes to auto-fill your verification code
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleEnableOtpAutoFill}
                                    className="px-4 py-1.5 rounded-xl bg-[#E31E24] hover:bg-red-600 text-white text-xs font-black uppercase tracking-wider shadow-md shadow-red-600/30 active:scale-95 transition-all shrink-0 cursor-pointer"
                                >
                                    Yes
                                </button>
                            </div>
                            {/* 5-second countdown progress bar */}
                            <motion.div
                                initial={{ width: "100%" }}
                                animate={{ width: "0%" }}
                                transition={{ duration: 5, ease: "linear" }}
                                className="h-0.5 bg-[#E31E24]"
                            />
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            <div ref={situationCardsRef} className={`w-full max-w-2xl mx-auto px-0 sm:px-4 transition-all duration-300`}>
                <div className="bg-white border-x-0 sm:border-x border-y border-slate-200 sm:rounded-[1rem] overflow-hidden shadow-none sm:shadow-2xl">
                    <div className="bg-slate-50 px-4 sm:px-6 py-2.5 sm:py-3 border-b border-slate-100 flex items-center justify-between">
                        <button onClick={prevStep} className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#E31E24] transition-all"><ArrowLeft className="w-3.5 h-3.5" /></button>
                        <div className="flex flex-col items-center">
                            <span className="text-[9px] font-bold text-[#E31E24] uppercase tracking-widest mb-0.5">{t("stepIndicator", { current: currentStepDisplay(), total: totalSteps })}</span>
                            <h4 className="text-slate-900 font-bold text-xs uppercase tracking-tighter">{serviceType ? t("serviceLabel", { service: serviceType }) : t("getStarted")}</h4>
                        </div>
                        <div className="w-8 h-8 flex items-center justify-center text-[#E31E24] font-bold text-[10px] bg-red-50 rounded-full">{Math.round(((currentStepDisplay()) / totalSteps) * 100)}%</div>
                    </div>

                    <div className="w-full h-1 bg-slate-100">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${((currentStepDisplay()) / totalSteps) * 100}%` }} className="h-full bg-[#E31E24]" />
                    </div>

                    <div className="relative p-3.5 sm:p-5 lg:p-6 min-h-[360px] sm:min-h-[300px] flex flex-col justify-center">
                        <AnimatePresence initial={false} custom={direction} mode="wait">
                            <motion.div key={serviceType ? `${serviceType}-${step}` : "selection"} custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }} className="w-full">

                                {/* ── INITIAL SITUATION SELECTION ── */}
                                {!serviceType && (
                                    <div className="space-y-5 text-center">
                                        <div className="space-y-1">
                                            <h3 className="text-lg font-bold text-slate-800">{t("situation.title")}</h3>
                                            <p className="text-slate-400 text-[11px]">{t("situation.subtitle")}</p>
                                        </div>

                                        {fromHero && formData.regNo && (
                                            <div className="flex items-center justify-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-xl max-w-xs mx-auto">
                                                <CheckCircle className="w-4 h-4 text-[#E31E24] shrink-0" />
                                                <span className="text-[11px] font-bold text-[#E31E24]">{t("situation.vehicleLoaded", { regNo: formData.regNo })}</span>
                                            </div>
                                        )}

                                        {/* Visual Image-Wave Selection Cards (Scrap left on desktop, Buy top on mobile) */}
                                        <div className="flex flex-col sm:flex-row-reverse gap-3 sm:gap-4 w-full max-w-[295px] sm:max-w-[540px] mx-auto px-1">
                                            {[
                                                ...(!fromHero ? [{
                                                    key: "buy",
                                                    Icon: Car,
                                                    image: "/buy-card-car-white.jpg",
                                                    title: t("situation.buy.title"),
                                                    waveGradientFrom: "#2563EB",
                                                    waveGradientTo: "#1E40AF",
                                                    arrowColor: "text-[#1D4ED8]",
                                                    wavePath: "M0,26 C85,42 175,40 265,24 C315,15 340,10 360,6 L360,120 L0,120 Z",
                                                    isHighlighted: false,
                                                    onClick: () => { setDirection(1); setServiceType("buy"); setStep(0) }
                                                }] : []),
                                                {
                                                    key: "scrap",
                                                    Icon: Recycle,
                                                    image: "/scrap-card-car-white.jpg",
                                                    title: t("situation.scrap.title"),
                                                    waveGradientFrom: "#E31E24",
                                                    waveGradientTo: "#B91C1C",
                                                    arrowColor: "text-[#E31E24]",
                                                    wavePath: "M0,14 C90,2 175,32 270,34 C315,35 340,26 360,18 L360,120 L0,120 Z",
                                                    isHighlighted: true,
                                                    onClick: () => { setDirection(1); setServiceType("scrap"); setStep(fromHero ? 1 : 0) }
                                                }
                                            ].map((opt) => (
                                                <motion.div
                                                    key={opt.key}
                                                    initial={{ opacity: 0, x: opt.key === "scrap" ? -80 : 80, scale: 0.95 }}
                                                    animate={isSituationInView ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: opt.key === "scrap" ? -80 : 80, scale: 0.95 }}
                                                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                                    className="w-full sm:flex-1"
                                                >
                                                <motion.button
                                                    type="button"
                                                    onClick={opt.onClick}
                                                    animate={opt.isHighlighted ? {
                                                        boxShadow: [
                                                            "0 0 0 2px rgba(227,30,36,0.35), 0 10px 26px rgba(227,30,36,0.16)",
                                                            "0 0 0 5px rgba(227,30,36,0.22), 0 14px 34px rgba(227,30,36,0.32)",
                                                            "0 0 0 2px rgba(227,30,36,0.35), 0 10px 26px rgba(227,30,36,0.16)",
                                                        ],
                                                    } : undefined}
                                                    transition={opt.isHighlighted ? {
                                                        duration: 1.8,
                                                        repeat: Infinity,
                                                        ease: "easeInOut",
                                                    } : undefined}
                                                    className={`relative w-full h-[185px] min-h-[185px] sm:h-[250px] sm:min-h-[250px] rounded-2xl overflow-hidden text-left group transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98] focus:outline-none cursor-pointer bg-white ${
                                                        opt.isHighlighted
                                                            ? "border-2 border-[#E31E24]/70"
                                                            : "border border-slate-200/90 shadow-[0_10px_28px_rgba(15,23,42,0.10)] hover:shadow-[0_16px_36px_rgba(15,23,42,0.16)]"
                                                    }`}
                                                >
                                                    {/* Top-Right Floating Badge on Scrap Card (overlaps cleanly without shrinking image) */}
                                                    {opt.isHighlighted && (
                                                        <span className="absolute top-2 right-2 z-20 px-2.5 py-0.5 rounded-full bg-[#E31E24] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-sm whitespace-nowrap">
                                                            Get Free Valuation
                                                        </span>
                                                    )}

                                                    {/* Top Car Photo on Pure White Background */}
                                                    <div className="absolute inset-x-0 top-0 h-[62%] bg-white flex items-center justify-center overflow-hidden px-3 pt-2">
                                                        <img
                                                            src={opt.image}
                                                            alt={opt.title}
                                                            className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-500"
                                                        />
                                                    </div>

                                                    {/* Curved Colored Wave Overlay */}
                                                    <svg
                                                        viewBox="0 0 360 120"
                                                        preserveAspectRatio="none"
                                                        className="absolute bottom-0 left-0 w-full h-[58%] pointer-events-none"
                                                    >
                                                        <defs>
                                                            <linearGradient id={`wave-grad-${opt.key}`} x1="0%" y1="0%" x2="0%" y2="100%">
                                                                <stop offset="0%" stopColor={opt.waveGradientFrom} />
                                                                <stop offset="100%" stopColor={opt.waveGradientTo} />
                                                            </linearGradient>
                                                        </defs>
                                                        {/* Subtle translucent upper crest */}
                                                        <path
                                                            d={opt.wavePath}
                                                            fill={opt.waveGradientFrom}
                                                            opacity="0.35"
                                                            transform="translate(0, -5)"
                                                        />
                                                        {/* Main solid gradient wave */}
                                                        <path
                                                            d={opt.wavePath}
                                                            fill={`url(#wave-grad-${opt.key})`}
                                                        />
                                                    </svg>

                                                    {/* Bottom Content: Icon + Title + Get Started Pill */}
                                                    <div className="absolute bottom-0 left-0 right-0 px-3.5 sm:px-4 pb-3 sm:pb-3.5 pt-2 flex flex-col gap-2 sm:gap-2.5 z-10">
                                                        <div className="flex items-center gap-1.5 sm:gap-2">
                                                            <opt.Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white shrink-0 drop-shadow-xs stroke-[2.3]" />
                                                            <span className="font-extrabold text-white text-xs sm:text-[15px] tracking-tight leading-tight drop-shadow-xs">
                                                                {opt.title}
                                                            </span>
                                                        </div>

                                                        <div className={`w-full py-1 sm:py-1.5 px-3 sm:px-3.5 rounded-full bg-white ${opt.arrowColor} flex items-center justify-between text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-md group-hover:shadow-lg transition-all duration-200`}>
                                                            <span>{t("situation.getStartedBtn")}</span>
                                                            <ChevronRight className="w-3.5 h-3.5 stroke-[3] group-hover:translate-x-0.5 transition-transform" />
                                                        </div>
                                                    </div>
                                                </motion.button>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                )}



                                {/* ── BUY FLOW ── */}
                                {serviceType === "buy" && (
                                    <>
                                        {step === 0 && (
                                            <div className="space-y-5 text-center">
                                                <h3 className="text-xl font-bold text-slate-900">{t("buyFlow.title")}</h3>
                                                <div className="space-y-3 max-w-md mx-auto">
                                                    {!formData.desiredCompany ? (
                                                        <div className="space-y-1.5 text-left">
                                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t("buyFlow.desiredBrand")}</label>
                                                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                                                {BRANDS.map((b) => (
                                                                    <button
                                                                        key={b}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setSelectedBrand(b);
                                                                            setSelectedModel("");
                                                                            setCustomModel("");
                                                                            setCdDiscount(null);
                                                                            setNewCarPrice(null);
                                                                            setRegistrationFee(null);
                                                                            setFormData(prev => ({
                                                                                ...prev,
                                                                                desiredCompany: b,
                                                                                desiredModel: ""
                                                                            }));
                                                                        }}
                                                                        className={`group flex flex-col items-center justify-center py-2 px-1 rounded-xl border transition-all ${formData.desiredCompany === b
                                                                                ? 'border-[#E31E24] bg-red-50 shadow-sm'
                                                                                : b === "Other"
                                                                                    ? 'border-dashed border-slate-200 bg-white hover:border-[#E31E24] hover:bg-red-50/30'
                                                                                    : 'border-slate-100 bg-white hover:border-red-200 hover:bg-red-50/50'
                                                                            }`}
                                                                    >
                                                                        {BRAND_LOGOS[b] ? (
                                                                            <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center mb-1 sm:mb-1.5 transition-transform group-hover:scale-110">
                                                                                <BrandLogo brand={b} className="w-6 h-6 sm:w-7 sm:h-7" />
                                                                            </div>
                                                                        ) : (
                                                                            <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-slate-100 rounded-full mb-1 sm:mb-1.5"><Car className="w-4 h-4 text-slate-400" /></div>
                                                                        )}
                                                                        <span className="text-[10px] sm:text-xs font-bold text-slate-700 text-center leading-tight whitespace-nowrap overflow-hidden text-ellipsis w-full px-0.5 flex items-center justify-center gap-1">
                                                                            {b}
                                                                            {b === "Other" && (
                                                                                <span className={`w-1 h-1 rounded-full transition-all ${formData.desiredCompany === b ? 'bg-[#E31E24] scale-125' : 'bg-red-400'}`} />
                                                                            )}
                                                                        </span>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            {/* Selected Brand Header */}
                                                            <div className="flex items-center justify-between bg-slate-50/80 border border-slate-200/60 rounded-xl px-4 py-2.5 shadow-sm text-left">
                                                                <div className="flex items-center gap-2">
                                                                    {selectedBrand && BRAND_LOGOS[selectedBrand] && (
                                                                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                                                                            <BrandLogo brand={selectedBrand} className="w-4 h-4" />
                                                                        </div>
                                                                    )}
                                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t("buyFlow.brandLabel")}</span>
                                                                    <span className="text-xs font-black text-slate-800">
                                                                        {selectedBrand === "Other" && customBrand ? customBrand : (selectedBrand === "Other" ? "Other" : selectedBrand)}
                                                                    </span>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSelectedBrand("");
                                                                        setSelectedModel("");
                                                                        setCustomBrand("");
                                                                        setCustomModel("");
                                                                        setCdDiscount(null);
                                                                        setNewCarPrice(null);
                                                                        setRegistrationFee(null);
                                                                        setFormData(prev => ({
                                                                            ...prev,
                                                                            desiredCompany: "",
                                                                            desiredModel: ""
                                                                        }));
                                                                    }}
                                                                    className="text-[9px] font-black text-[#E31E24] hover:underline uppercase tracking-widest"
                                                                >
                                                                    {t("buyFlow.change")}
                                                                </button>
                                                            </div>

                                                            {/* Custom Brand Input (if "Other" brand is selected) */}
                                                            {selectedBrand === "Other" && (
                                                                <div className="space-y-1 text-left">
                                                                    <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("buyFlow.brandName")}</label>
                                                                    <input
                                                                        type="text"
                                                                        placeholder={t("buyFlow.brandPlaceholder")}
                                                                        value={customBrand}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            setCustomBrand(val);
                                                                            setFormData(prev => ({ ...prev, desiredCompany: val || "Other" }));
                                                                        }}
                                                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:border-[#E31E24]"
                                                                    />
                                                                </div>
                                                            )}

                                                            {/* Model Selection (based on selected brand) */}
                                                            <div className="space-y-1.5 text-left">
                                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t("buyFlow.desiredModel")}</label>
                                                                {selectedBrand !== "Other" && BRAND_MODELS[selectedBrand] ? (
                                                                    <>
                                                                        <div className="grid grid-cols-3 gap-2">
                                                                            {BRAND_MODELS[selectedBrand].map((m) => (
                                                                                <button
                                                                                    key={m}
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setSelectedModel(m);
                                                                                        setCdDiscount(null);
                                                                                        setNewCarPrice(null);
                                                                                        setRegistrationFee(null);
                                                                                        setFormData(prev => ({
                                                                                            ...prev,
                                                                                            desiredModel: m === "Other" ? customModel : m
                                                                                        }));
                                                                                    }}
                                                                                    className={`py-2 px-1 rounded-xl border text-[10px] sm:text-xs font-semibold text-center transition-all ${selectedModel === m
                                                                                            ? 'border-[#E31E24] bg-red-50 text-[#E31E24] font-bold shadow-sm'
                                                                                            : m === "Other"
                                                                                                ? 'border-dashed border-slate-200 bg-white hover:border-[#E31E24] hover:bg-red-50/30 text-slate-500 hover:text-[#E31E24]'
                                                                                                : 'border-slate-100 bg-white hover:border-red-100 hover:bg-red-50/20 text-slate-600'
                                                                                        }`}
                                                                                >
                                                                                    {m === "Other" ? (
                                                                                        <span className="flex items-center justify-center gap-1.5">
                                                                                            {m}
                                                                                            <span className={`w-1.5 h-1.5 rounded-full transition-all ${selectedModel === m ? 'bg-[#E31E24] scale-125' : 'bg-red-400'}`} />
                                                                                        </span>
                                                                                    ) : (
                                                                                        m
                                                                                    )}
                                                                                </button>
                                                                            ))}
                                                                        </div>

                                                                        {/* Custom Model Input (if "Other" model is selected from grid) */}
                                                                        {selectedModel === "Other" && (
                                                                            <div className="mt-2.5 space-y-1">
                                                                                <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("buyFlow.modelName")}</label>
                                                                                <input
                                                                                    type="text"
                                                                                    placeholder={t("buyFlow.modelPlaceholder")}
                                                                                    value={customModel}
                                                                                    onChange={(e) => {
                                                                                        const val = e.target.value;
                                                                                        setCustomModel(val);
                                                                                        setFormData(prev => ({ ...prev, desiredModel: val }));
                                                                                    }}
                                                                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#E31E24]"
                                                                                />
                                                                            </div>
                                                                        )}
                                                                    </>
                                                                ) : (
                                                                    /* Fallback text input for custom brands */
                                                                    <input
                                                                        type="text"
                                                                        placeholder="e.g. Swift"
                                                                        value={formData.desiredModel}
                                                                        onChange={(e) => setFormData({ ...formData, desiredModel: e.target.value })}
                                                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#E31E24]"
                                                                    />
                                                                )}
                                                            </div>
                                                        </>
                                                    )}
                                                </div>

                                                <button disabled={!formData.desiredCompany || !formData.desiredModel} onClick={nextStep} className="w-full max-w-md mx-auto py-3 bg-[#E31E24] text-white font-bold rounded-xl shadow-lg hover:bg-red-600 transition-all uppercase tracking-widest text-[11px]">{t("scrapFlow.confirmAndContinue")}</button>
                                            </div>
                                        )}
                                        {step === 1 && (
                                            <div className="space-y-5 text-center">
                                                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-3"><User className="w-7 h-7 text-[#E31E24]" /></div>
                                                <h3 className="text-xl font-bold text-slate-900">{t("buyFlow.name")}</h3>
                                                <input
                                                    type="text"
                                                    placeholder={t("buyFlow.namePlaceholder")}
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            if (formData.name && formData.name.trim()) {
                                                                nextStep();
                                                            }
                                                        }
                                                    }}
                                                    className="w-full max-w-md mx-auto px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#E31E24]"
                                                    autoFocus
                                                />
                                                <button
                                                    disabled={!formData.name || !formData.name.trim()}
                                                    onClick={nextStep}
                                                    className="w-full max-w-md mx-auto py-2.5 bg-[#E31E24] text-white font-bold rounded-xl shadow-lg hover:bg-red-600 transition-all uppercase tracking-widest text-[10px] disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {t("buyFlow.continue")}
                                                </button>
                                            </div>
                                        )}
                                        {step === 2 && (
                                            <div className="space-y-5 text-center">
                                                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                                    {otpSent ? <Lock className="w-7 h-7 text-[#E31E24]" /> : <Smartphone className="w-7 h-7 text-[#E31E24]" />}
                                                </div>
                                                <h3 className="text-xl font-bold text-slate-900">{otpSent ? t("buyFlow.phoneVerification") : t("buyFlow.phone")}</h3>

                                                <div className="space-y-3 max-w-md mx-auto">
                                                    <div className="relative">
                                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">+91</span>
                                                        <input
                                                            type="tel"
                                                            disabled={otpSent}
                                                            placeholder="10-digit number"
                                                            value={formData.phone}
                                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    e.preventDefault();
                                                                    if (formData.phone.length === 10 && !isSendingOtp) {
                                                                        handleSendOtp();
                                                                    }
                                                                }
                                                            }}
                                                            className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-lg font-bold text-slate-900 focus:outline-none focus:border-[#E31E24] disabled:opacity-50"
                                                            maxLength={10}
                                                        />
                                                    </div>

                                                    {otpSent && (
                                                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                                                            <input
                                                                ref={otpInputRef}
                                                                type="text"
                                                                inputMode="numeric"
                                                                pattern="[0-9]*"
                                                                name="one-time-code"
                                                                autoComplete="one-time-code"
                                                                placeholder={isSandboxMode ? "Use: 000000" : "••••••"}
                                                                value={formData.otp}
                                                                onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        if ((formData.otp.length === 6 || formData.otp.length === 4) && !isVerifying) {
                                                                            handleVerifyOtp();
                                                                        }
                                                                    }
                                                                }}
                                                                className="w-full px-4 py-2.5 bg-slate-50 border border-[#E31E24]/30 rounded-xl text-2xl text-center font-black tracking-[0.4em] text-slate-900 focus:outline-none focus:border-[#E31E24]"
                                                                maxLength={6}
                                                                autoFocus
                                                            />
                                                            {isSandboxMode && (
                                                                <p className="text-[10px] text-amber-600 font-bold">⚡ Sandbox mode — enter 000000</p>
                                                            )}
                                                            <button
                                                                onClick={() => { setOtpSent(false); setFormData({ ...formData, otp: "" }); setIsSandboxMode(false); }}
                                                                className="text-[10px] font-bold text-slate-400 hover:text-[#E31E24] uppercase tracking-widest transition-colors"
                                                            >
                                                                {t("buyFlow.change")}
                                                            </button>
                                                        </motion.div>
                                                    )}
                                                </div>

                                                <button
                                                    disabled={(otpSent ? (formData.otp.length !== 6 && formData.otp.length !== 4) : formData.phone.length !== 10) || isSendingOtp || isVerifying}
                                                    onClick={otpSent ? handleVerifyOtp : handleSendOtp}
                                                    className="w-full max-w-md mx-auto py-2.5 bg-[#E31E24] text-white font-bold rounded-xl shadow-lg hover:bg-red-600 transition-all uppercase text-[10px] tracking-widest flex items-center justify-center gap-2"
                                                >
                                                    {isSendingOtp || isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : (otpSent ? t("buyFlow.verifyOtp") : t("buyFlow.sendOtp"))}
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* ── SCRAP FLOW ── */}
                                {serviceType === "scrap" && (
                                    <>
                                        {step === 0 && (
                                            isFetching ? (
                                                <div className="flex flex-col items-center justify-center py-6 space-y-5 animate-fadeIn">
                                                    {/* Running Car Track Container */}
                                                    <div className="relative w-64 h-28 flex flex-col items-center justify-center overflow-hidden bg-slate-50/50 rounded-2xl border border-slate-100">
                                                        {/* Wind/Speed lines moving fast */}
                                                        <div className="absolute inset-0 pointer-events-none overflow-hidden">
                                                            <motion.div
                                                                className="absolute h-[1.5px] bg-[#E31E24]/20 w-8 rounded-full"
                                                                style={{ top: "20%", right: -40 }}
                                                                animate={{ x: [0, -320] }}
                                                                transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
                                                            />
                                                            <motion.div
                                                                className="absolute h-[1.5px] bg-slate-300/60 w-12 rounded-full"
                                                                style={{ top: "45%", right: -40 }}
                                                                animate={{ x: [0, -320] }}
                                                                transition={{ repeat: Infinity, duration: 0.7, ease: "linear", delay: 0.15 }}
                                                            />
                                                            <motion.div
                                                                className="absolute h-[1.5px] bg-slate-400/20 w-10 rounded-full"
                                                                style={{ top: "70%", right: -40 }}
                                                                animate={{ x: [0, -320] }}
                                                                transition={{ repeat: Infinity, duration: 0.6, ease: "linear", delay: 0.3 }}
                                                            />
                                                        </div>

                                                        {/* Bouncing Driving Sedan */}
                                                        <motion.div
                                                            className="relative z-10"
                                                            animate={{
                                                                y: [0, -3, 0],
                                                                rotate: [0, -0.5, 0.5, 0]
                                                            }}
                                                            transition={{
                                                                repeat: Infinity,
                                                                duration: 0.45,
                                                                ease: "easeInOut"
                                                            }}
                                                        >
                                                            <Car className="w-14 h-14 text-[#E31E24] filter drop-shadow-[0_4px_6px_rgba(227,30,36,0.3)]" />
                                                        </motion.div>

                                                        {/* Road Dash lines underneath */}
                                                        <div className="w-44 h-[3px] bg-slate-200/80 rounded-full relative overflow-hidden flex items-center mt-2.5">
                                                            <motion.div
                                                                className="absolute h-[2px] bg-slate-400/80 w-10 rounded-full"
                                                                initial={{ x: 180 }}
                                                                animate={{ x: -50 }}
                                                                transition={{ repeat: Infinity, duration: 0.45, ease: "linear" }}
                                                            />
                                                            <motion.div
                                                                className="absolute h-[2px] bg-slate-400/80 w-10 rounded-full"
                                                                initial={{ x: 90 }}
                                                                animate={{ x: -140 }}
                                                                transition={{ repeat: Infinity, duration: 0.45, ease: "linear", delay: 0.22 }}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Status text with animated typing dots */}
                                                    <div className="space-y-1.5 text-center">
                                                        <p className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center justify-center gap-1.5">
                                                            {t("scrapFlow.fetching")}
                                                            <span className="flex gap-0.5 items-center">
                                                                <span className="w-1.5 h-1.5 bg-[#E31E24] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                                <span className="w-1.5 h-1.5 bg-[#E31E24] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                                <span className="w-1.5 h-1.5 bg-[#E31E24] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                                            </span>
                                                        </p>
                                                        <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">Connecting to RTO details for {formData.regNo}</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-4 sm:space-y-6 text-center py-4 sm:py-6 animate-fadeIn relative overflow-hidden rounded-2xl">
                                                    {/* Animated Background Gradients */}
                                                    <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
                                                        <motion.div
                                                            className="absolute -top-12 -left-12 w-44 h-44 bg-red-500/5 rounded-full blur-2xl"
                                                            animate={{
                                                                x: [0, 20, 0],
                                                                y: [0, 20, 0],
                                                            }}
                                                            transition={{
                                                                duration: 6,
                                                                repeat: Infinity,
                                                                ease: "easeInOut"
                                                            }}
                                                        />
                                                        <motion.div
                                                            className="absolute -bottom-12 -right-12 w-44 h-44 bg-amber-500/5 rounded-full blur-2xl"
                                                            animate={{
                                                                x: [0, -20, 0],
                                                                y: [0, -20, 0],
                                                            }}
                                                            transition={{
                                                                duration: 6,
                                                                repeat: Infinity,
                                                                ease: "easeInOut",
                                                                delay: 3
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="space-y-1 relative z-10">
                                                        <span className="text-[9px] sm:text-[10px] font-black text-[#E31E24] uppercase tracking-[0.2em] bg-red-50/80 px-3 py-1 rounded-full">Registration</span>
                                                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-2.5">{t("scrapFlow.regNumber")}</h3>
                                                        <p className="text-slate-400 text-[10.5px] sm:text-[11.5px] font-medium px-2">{t("scrapFlow.enterReg")}</p>
                                                    </div>

                                                    {/* Premium Input Container */}
                                                    <div className="relative max-w-md mx-auto px-1 relative z-10">
                                                        <input
                                                            type="text"
                                                            placeholder={t("scrapFlow.regPlaceholder")}
                                                            value={formData.regNo}
                                                            onChange={(e) => setFormData({ ...formData, regNo: e.target.value.toUpperCase() })}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    e.preventDefault();
                                                                    if (formData.regNo && !isFetching) {
                                                                        handleRegSubmit();
                                                                    }
                                                                }
                                                            }}
                                                            className="w-full px-4 sm:px-5 py-3 sm:py-3.5 bg-slate-50/60 hover:bg-slate-50 border-2 border-slate-100 focus:bg-white focus:border-[#E31E24] focus:ring-4 focus:ring-[#E31E24]/10 rounded-xl text-center text-sm xs:text-base sm:text-lg md:text-xl font-black tracking-widest text-slate-800 placeholder:text-slate-300 placeholder:font-semibold placeholder:tracking-normal focus:outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
                                                        />
                                                    </div>

                                                    <button
                                                        disabled={!formData.regNo || isFetching}
                                                        onClick={handleRegSubmit}
                                                        className="relative overflow-hidden w-full max-w-md mx-auto py-2.5 sm:py-3 bg-[#E31E24] hover:bg-[#c9181d] text-white font-bold rounded-xl shadow-lg shadow-red-500/10 hover:shadow-red-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 group uppercase tracking-widest text-xs border border-red-500/10 relative z-10"
                                                    >
                                                        {/* Sweeping shine effect */}
                                                        <span className="absolute inset-0 w-[200%] bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />

                                                        <span className="relative z-10 font-bold uppercase tracking-wider text-xs">
                                                            {t("scrapFlow.fetchDetails")}
                                                        </span>
                                                    </button>
                                                </div>
                                            )
                                        )}
                                        {step === 1 && (
                                            <div className="space-y-4 relative overflow-hidden rounded-2xl py-2">
                                                {/* Animated Background Gradients */}
                                                <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
                                                    <motion.div
                                                        className="absolute -top-12 -left-12 w-44 h-44 bg-red-500/5 rounded-full blur-2xl"
                                                        animate={{
                                                            x: [0, 20, 0],
                                                            y: [0, 20, 0],
                                                        }}
                                                        transition={{
                                                            duration: 6,
                                                            repeat: Infinity,
                                                            ease: "easeInOut"
                                                        }}
                                                    />
                                                    <motion.div
                                                        className="absolute -bottom-12 -right-12 w-44 h-44 bg-amber-500/5 rounded-full blur-2xl"
                                                        animate={{
                                                            x: [0, -20, 0],
                                                            y: [0, -20, 0],
                                                        }}
                                                        transition={{
                                                            duration: 6,
                                                            repeat: Infinity,
                                                            ease: "easeInOut",
                                                            delay: 3
                                                        }}
                                                    />
                                                </div>

                                                <div className="text-center pt-2 relative z-10">
                                                    <h3 className="text-lg font-bold text-slate-900">{t("scrapFlow.verifyTitle")}</h3>
                                                    <p className="text-slate-500 text-[11px] font-medium">{t("scrapFlow.isThisYourVehicle")}</p>
                                                </div>

                                                <motion.div
                                                    variants={{
                                                        hidden: { opacity: 0 },
                                                        show: {
                                                            opacity: 1,
                                                            transition: { staggerChildren: 0.06 }
                                                        }
                                                    }}
                                                    initial="hidden"
                                                    animate="show"
                                                    className="grid grid-cols-2 gap-2.5 max-w-md mx-auto relative z-10"
                                                >
                                                    <motion.div
                                                        variants={{
                                                            hidden: { opacity: 0, y: 8 },
                                                            show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 25 } }
                                                        }}
                                                        className="space-y-0.5"
                                                    >
                                                        <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("scrapFlow.brand")}</label>
                                                        <input type="text" value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-bold text-slate-900 focus:outline-none focus:border-[#E31E24]" />
                                                    </motion.div>
                                                    <motion.div
                                                        variants={{
                                                            hidden: { opacity: 0, y: 8 },
                                                            show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 25 } }
                                                        }}
                                                        className="space-y-0.5"
                                                    >
                                                        <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("scrapFlow.model")}</label>
                                                        <input type="text" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-bold text-slate-900 focus:outline-none focus:border-[#E31E24]" placeholder="e.g. Santro" />
                                                    </motion.div>
                                                    <motion.div
                                                        variants={{
                                                            hidden: { opacity: 0, y: 8 },
                                                            show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 25 } }
                                                        }}
                                                        className="space-y-0.5"
                                                    >
                                                        <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("scrapFlow.ownerName")}</label>
                                                        <input type="text" value={maskOwnerName(formData.ownerName)} readOnly className="w-full px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-bold text-slate-900 focus:outline-none cursor-default" placeholder="e.g. Sxxxx Kxxxx" />
                                                    </motion.div>
                                                    <motion.div
                                                        variants={{
                                                            hidden: { opacity: 0, y: 8 },
                                                            show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 25 } }
                                                        }}
                                                        className="space-y-0.5"
                                                    >
                                                        <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("scrapFlow.fuel")}</label>
                                                        <input type="text" value={formData.fuel} onChange={(e) => setFormData({ ...formData, fuel: e.target.value })} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-bold text-slate-900 focus:outline-none focus:border-[#E31E24]" placeholder="e.g. Petrol" />
                                                    </motion.div>
                                                </motion.div>

                                                <motion.button
                                                    initial={{ opacity: 0, y: 12 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 22 }}
                                                    onClick={nextStep}
                                                    className="w-full max-w-md mx-auto py-2.5 bg-[#E31E24] text-white font-bold rounded-xl shadow-lg hover:bg-red-600 transition-all uppercase text-[10px] tracking-widest flex items-center justify-center relative z-10"
                                                >
                                                    {t("scrapFlow.confirmAndContinue")}
                                                </motion.button>
                                            </div>
                                        )}

                                        {step === 3 && (
                                            <div className="space-y-5 text-center relative overflow-hidden rounded-2xl py-3">
                                                {/* Animated Background Gradients */}
                                                <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
                                                    <motion.div
                                                        className="absolute -top-12 -left-12 w-44 h-44 bg-red-500/5 rounded-full blur-2xl"
                                                        animate={{
                                                            x: [0, 20, 0],
                                                            y: [0, 20, 0],
                                                        }}
                                                        transition={{
                                                            duration: 6,
                                                            repeat: Infinity,
                                                            ease: "easeInOut"
                                                        }}
                                                    />
                                                    <motion.div
                                                        className="absolute -bottom-12 -right-12 w-44 h-44 bg-amber-500/5 rounded-full blur-2xl"
                                                        animate={{
                                                            x: [0, -20, 0],
                                                            y: [0, -20, 0],
                                                        }}
                                                        transition={{
                                                            duration: 6,
                                                            repeat: Infinity,
                                                            ease: "easeInOut",
                                                            delay: 3
                                                        }}
                                                    />
                                                </div>

                                                <div className="space-y-1 relative z-10">
                                                    <h3 className="text-xl font-bold text-slate-900 leading-tight">{t("buyFlow.title")}</h3>
                                                    <p className="text-slate-500 text-[11px] font-medium mb-3">{t("scrapFlow.desiredCarSubtitle")}</p>
                                                </div>

                                                <div className="space-y-4 max-w-md mx-auto relative z-10">
                                                    {!selectedBrand ? (
                                                        <div className="space-y-1.5 text-left">
                                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t("buyFlow.desiredBrand")}</label>
                                                            <motion.div
                                                                variants={{
                                                                    hidden: { opacity: 0 },
                                                                    show: {
                                                                        opacity: 1,
                                                                        transition: { staggerChildren: 0.03 }
                                                                    }
                                                                }}
                                                                initial="hidden"
                                                                animate="show"
                                                                className="grid grid-cols-3 sm:grid-cols-4 gap-2"
                                                            >
                                                                {BRANDS.map((b) => (
                                                                    <motion.button
                                                                        variants={{
                                                                            hidden: { opacity: 0, scale: 0.95 },
                                                                            show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 25 } }
                                                                        }}
                                                                        key={b}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setSelectedBrand(b);
                                                                            setSelectedModel("");
                                                                            setCustomModel("");
                                                                            setCdDiscount(null);
                                                                            setNewCarPrice(null);
                                                                            setRegistrationFee(null);
                                                                            setFormData(prev => ({
                                                                                ...prev,
                                                                                desiredCompany: b === "Other" ? customBrand : b,
                                                                                desiredModel: ""
                                                                            }));
                                                                        }}
                                                                        className={`group flex flex-col items-center justify-center py-2 px-1 rounded-xl border transition-all ${(selectedBrand === b || formData.desiredCompany === b)
                                                                                ? 'border-[#E31E24] bg-red-50 shadow-sm'
                                                                                : b === "Other"
                                                                                    ? 'border-dashed border-slate-200 bg-white hover:border-[#E31E24] hover:bg-red-50/30'
                                                                                    : 'border-slate-100 bg-white hover:border-red-200 hover:bg-red-50/50'
                                                                            }`}
                                                                    >
                                                                        {BRAND_LOGOS[b] ? (
                                                                            <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center mb-1 sm:mb-1.5 transition-transform group-hover:scale-110">
                                                                                <BrandLogo brand={b} className="w-6 h-6 sm:w-7 sm:h-7" />
                                                                            </div>
                                                                        ) : (
                                                                            <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-slate-100 rounded-full mb-1 sm:mb-1.5">
                                                                                <Car className="w-4 h-4 text-slate-400" />
                                                                            </div>
                                                                        )}
                                                                        <span className="text-[10px] sm:text-xs font-bold text-slate-700 text-center leading-tight whitespace-nowrap overflow-hidden text-ellipsis w-full px-0.5 flex items-center justify-center gap-1">
                                                                            {b}
                                                                            {b === "Other" && (
                                                                                <span className={`w-1 h-1 rounded-full transition-all ${(selectedBrand === b || formData.desiredCompany === b) ? 'bg-[#E31E24] scale-125' : 'bg-red-400'}`} />
                                                                            )}
                                                                        </span>
                                                                    </motion.button>
                                                                ))}
                                                            </motion.div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            {/* Selected Brand Header */}
                                                            <div className="flex items-center justify-between bg-slate-50/80 border border-slate-200/60 rounded-xl px-4 py-2.5 shadow-sm text-left">
                                                                <div className="flex items-center gap-2">
                                                                    {selectedBrand && BRAND_LOGOS[selectedBrand] && (
                                                                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                                                                            <BrandLogo brand={selectedBrand} className="w-4 h-4" />
                                                                        </div>
                                                                    )}
                                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t("buyFlow.brandLabel")}</span>
                                                                    <span className="text-xs font-black text-slate-800">{selectedBrand === "Other" && customBrand ? customBrand : selectedBrand}</span>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSelectedBrand("");
                                                                        setSelectedModel("");
                                                                        setCustomBrand("");
                                                                        setCustomModel("");
                                                                        setCdDiscount(null);
                                                                        setNewCarPrice(null);
                                                                        setRegistrationFee(null);
                                                                        setFormData(prev => ({
                                                                            ...prev,
                                                                            desiredCompany: "",
                                                                            desiredModel: ""
                                                                        }));
                                                                    }}
                                                                    className="text-[9px] font-black text-[#E31E24] hover:underline uppercase tracking-widest"
                                                                >
                                                                    {t("buyFlow.change")}
                                                                </button>
                                                            </div>

                                                            {/* Custom Brand Input (if "Other" brand is selected) */}
                                                            {selectedBrand === "Other" && (
                                                                <motion.div
                                                                    initial={{ opacity: 0, y: 5 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    className="mt-1.5 space-y-1 text-left"
                                                                >
                                                                    <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("buyFlow.enterBrandName")}</label>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="e.g. Ford, Chevrolet, etc."
                                                                        value={customBrand}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            setCustomBrand(val);
                                                                            setFormData(prev => ({ ...prev, desiredCompany: val }));
                                                                        }}
                                                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-150 focus:bg-white focus:border-[#E31E24] focus:ring-4 focus:ring-[#E31E24]/10 rounded-xl text-sm font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none transition-all duration-200 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]"
                                                                    />
                                                                </motion.div>
                                                            )}

                                                            {/* Model Selection (based on selected brand) */}
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 8 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                className="space-y-1.5 text-left pt-1"
                                                            >
                                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t("scrapFlow.model")}</label>

                                                                {selectedBrand !== "Other" && BRAND_MODELS[selectedBrand] ? (
                                                                    <>
                                                                        <div className="grid grid-cols-3 gap-2">
                                                                            {BRAND_MODELS[selectedBrand].map((m) => (
                                                                                <button
                                                                                    key={m}
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setSelectedModel(m);
                                                                                        setFormData(prev => ({
                                                                                            ...prev,
                                                                                            desiredModel: m === "Other" ? customModel : m
                                                                                        }));
                                                                                    }}
                                                                                    className={`py-2 px-1 rounded-xl border text-[10px] sm:text-xs font-semibold text-center transition-all ${selectedModel === m
                                                                                            ? 'border-[#E31E24] bg-red-50 text-[#E31E24] font-bold shadow-sm'
                                                                                            : m === "Other"
                                                                                                ? 'border-dashed border-slate-200 bg-white hover:border-[#E31E24] hover:bg-red-50/30 text-slate-500 hover:text-[#E31E24]'
                                                                                                : 'border-slate-100 bg-white hover:border-red-100 hover:bg-red-50/20 text-slate-600'
                                                                                        }`}
                                                                                >
                                                                                    {m === "Other" ? (
                                                                                        <span className="flex items-center justify-center gap-1.5">
                                                                                            {m}
                                                                                            <span className={`w-1.5 h-1.5 rounded-full transition-all ${selectedModel === m ? 'bg-[#E31E24] scale-125' : 'bg-red-400'}`} />
                                                                                        </span>
                                                                                    ) : (
                                                                                        m
                                                                                    )}
                                                                                </button>
                                                                            ))}
                                                                        </div>

                                                                        {selectedModel === "Other" && (
                                                                            <motion.div
                                                                                initial={{ opacity: 0, y: 5 }}
                                                                                animate={{ opacity: 1, y: 0 }}
                                                                                className="mt-2.5 space-y-1"
                                                                            >
                                                                                <label className="text-[8px] font-bold text-slate-400 uppercase ml-1">{t("buyFlow.enterModelName")}</label>
                                                                                <input
                                                                                    type="text"
                                                                                    placeholder={t("buyFlow.modelPlaceholder")}
                                                                                    value={customModel}
                                                                                    onChange={(e) => {
                                                                                        const val = e.target.value;
                                                                                        setCustomModel(val);
                                                                                        setFormData(prev => ({ ...prev, desiredModel: val }));
                                                                                    }}
                                                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-150 focus:bg-white focus:border-[#E31E24] focus:ring-4 focus:ring-[#E31E24]/10 rounded-xl text-sm font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none transition-all duration-200 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]"
                                                                                />
                                                                            </motion.div>
                                                                        )}
                                                                    </>
                                                                ) : (
                                                                    <input
                                                                        type="text"
                                                                        placeholder={t("buyFlow.modelPlaceholder")}
                                                                        value={customModel}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            setCustomModel(val);
                                                                            setFormData(prev => ({ ...prev, desiredModel: val }));
                                                                        }}
                                                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-150 focus:bg-white focus:border-[#E31E24] focus:ring-4 focus:ring-[#E31E24]/10 rounded-xl text-center text-sm font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none transition-all duration-200 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]"
                                                                    />
                                                                )}
                                                            </motion.div>
                                                        </>
                                                    )}
                                                </div>

                                                <motion.button
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 22 }}
                                                    disabled={!formData.desiredCompany || !formData.desiredModel}
                                                    onClick={() => nextStep()}
                                                    className="w-full max-w-md mx-auto py-2.5 bg-[#E31E24] text-white font-bold rounded-xl shadow-lg hover:bg-red-600 transition-all uppercase tracking-widest text-[10px] relative z-10"
                                                >
                                                    {t("scrapFlow.confirmAndContinue")}
                                                </motion.button>
                                            </div>
                                        )}

                                        {step === 4 && (() => {
                                            return (
                                                <div className="space-y-3">
                                                    <div className="text-center space-y-1 mb-2">
                                                        <h3 className="text-base sm:text-lg md:text-xl font-black text-slate-900 tracking-tight leading-tight mt-1">{t("scrapFlow.readyTitle")}</h3>
                                                        <div className="flex justify-center items-center py-2">
                                                            <div className="w-full max-w-2xl bg-white border border-slate-200/80 rounded-[1rem] p-4 sm:p-5 shadow-sm relative overflow-hidden">
                                                                <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />

                                                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-center relative z-10">
                                                                    {/* Left (Desktop) / Bottom (Mobile): Unlock Valuation & Benefits Form */}
                                                                    <div className="sm:col-span-7 order-2 sm:order-1 w-full flex flex-col items-center sm:items-start text-center sm:text-left space-y-3">
                                                                        <div>
                                                                            <h4 className="text-xs sm:text-sm font-black text-[#E31E24] uppercase tracking-wider mb-1">
                                                                                {otpSent ? t("scrapFlow.verifyIdentity") : (formData.buyNew === "no" ? t("scrapFlow.unlockValuation") : t("scrapFlow.unlockCd"))}
                                                                            </h4>
                                                                            <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                                                                                {otpSent
                                                                                    ? t("scrapFlow.enterOtpSent")
                                                                                    : (formData.buyNew === "no"
                                                                                        ? t("scrapFlow.enterPhoneValuation")
                                                                                        : t("scrapFlow.enterPhoneCd"))}
                                                                            </p>
                                                                        </div>

                                                                        <div className="w-full space-y-2.5">
                                                                            <div className="relative">
                                                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">+91</span>
                                                                                <input
                                                                                    type="tel"
                                                                                    disabled={otpSent}
                                                                                    placeholder="10-digit number"
                                                                                    value={formData.phone}
                                                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                                                                                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#E31E24]/60 focus:bg-white rounded-lg text-base font-bold text-slate-900 focus:outline-none transition-all disabled:opacity-50"
                                                                                    maxLength={10}
                                                                                />
                                                                            </div>

                                                                            {otpSent && (
                                                                                <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="space-y-1.5">
                                                                                    <input
                                                                                        ref={otpInputRef}
                                                                                        type="text"
                                                                                        inputMode="numeric"
                                                                                        pattern="[0-9]*"
                                                                                        name="one-time-code"
                                                                                        autoComplete="one-time-code"
                                                                                        placeholder={isSandboxMode ? "Use: 000000" : "••••••"}
                                                                                        value={formData.otp}
                                                                                        onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                                                                                        className="w-full px-3 py-2.5 bg-slate-50 border border-[#E31E24]/30 rounded-lg text-xl text-center font-black tracking-[0.35em] text-slate-900 focus:outline-none focus:border-[#E31E24]"
                                                                                        maxLength={6}
                                                                                        autoFocus
                                                                                    />
                                                                                    {isSandboxMode && (
                                                                                        <p className="text-[8px] text-amber-600 font-bold">⚡ Sandbox mode — enter 000000</p>
                                                                                    )}
                                                                                    <button
                                                                                        onClick={() => { setOtpSent(false); setFormData({ ...formData, otp: "" }); setIsSandboxMode(false); }}
                                                                                        className="text-[9px] font-bold text-slate-400 hover:text-[#E31E24] uppercase tracking-widest transition-colors"
                                                                                        type="button"
                                                                                    >
                                                                                        {t("scrapFlow.changeNumber")}
                                                                                    </button>
                                                                                </motion.div>
                                                                            )}

                                                                            <button
                                                                                disabled={(otpSent ? (formData.otp.length !== 6 && formData.otp.length !== 4) : formData.phone.length !== 10) || isSendingOtp || isVerifying}
                                                                                onClick={otpSent ? handleVerifyOtp : handleSendOtp}
                                                                                className="w-full py-2.5 bg-[#E31E24] hover:bg-red-600 text-white font-black rounded-lg shadow-md shadow-red-500/25 transition-all uppercase text-xs tracking-widest flex items-center justify-center gap-1.5"
                                                                            >
                                                                                {isSendingOtp || isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : (otpSent ? t("scrapFlow.verifyAndCalculate") : t("scrapFlow.sendOtp"))}
                                                                            </button>
                                                                        </div>
                                                                    </div>

                                                                    {/* Right (Desktop) / Top (Mobile): Blurred Valuation Number with Lock Overlay */}
                                                                    <div className="sm:col-span-5 order-1 sm:order-2 bg-gradient-to-br from-[#162030] via-[#101826] to-[#0a0f18] rounded-xl p-4 sm:p-5 border border-slate-800 shadow-lg flex flex-col items-center justify-center text-center relative overflow-hidden w-full sm:h-full min-h-[125px] sm:min-h-[155px]">
                                                                        <div className="absolute -top-8 -right-8 w-24 h-24 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
                                                                        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-[#E31E24]/15 rounded-full blur-2xl pointer-events-none" />

                                                                        <p className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.18em] mb-1.5 sm:mb-2 relative z-10">
                                                                            {t("evaluationFinalized.totalBenefit")}
                                                                        </p>

                                                                        {/* Blurred Valuation Figure + Centered Lock Badge */}
                                                                        <div className="relative flex items-center justify-center py-2 px-3 my-0.5 sm:my-1">
                                                                            <span
                                                                                aria-hidden="true"
                                                                                className="text-2xl sm:text-3xl font-black text-white tracking-tight blur-[4px] select-none pointer-events-none"
                                                                            >
                                                                                ₹{formatCurrency(grandTotalBenefit)}*
                                                                            </span>
                                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#E31E24] border-2 border-white/30 text-white flex items-center justify-center shadow-[0_0_20px_rgba(227,30,36,0.55)]">
                                                                                    <Lock className="w-4 h-4 stroke-[2.5]" />
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        <p className="text-[10px] text-slate-400 font-semibold mt-1.5 sm:mt-2 relative z-10">
                                                                            Verify phone to unlock exact value
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </>
                                )}

                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="bg-slate-50/50 px-4 sm:px-6 py-2.5 sm:py-3 border-t border-slate-100 flex flex-wrap gap-2">
                        {formData.regNo && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-full text-[9px] font-bold text-slate-600 uppercase">{formData.regNo}</span>}
                        {formData.brand && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-full text-[9px] font-bold text-slate-600 uppercase">{formData.brand}</span>}
                        {formData.kms && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-full text-[9px] font-bold text-slate-600 uppercase">{formData.kms} KM</span>}
                    </div>
                    <div id="wizard-recaptcha-container"></div>
                </div>
            </div>
        </>
    )
}

