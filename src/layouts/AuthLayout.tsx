import { Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, ChevronDown, Globe, Lock, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { useLanguage } from "@/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { locale, setLocale, t, languages } = useLanguage();
  const currentLang = languages.find((l) => l.code === locale) || languages[0]!;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden bg-slate-950">
      {/* 1. Indian National Tricolor Ribbon */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808] z-30 relative shrink-0" />

      {/* Photographic Indian Parliament Background across entire layout */}
      <div
        className="fixed inset-0 bg-cover bg-center pointer-events-none"
        style={{ backgroundImage: `url('/images/parliament-hero.jpg')` }}
      />
      {/* Balanced subtle gradient overlay so Parliament building is clearly visible */}
      <div className="fixed inset-0 bg-gradient-to-r from-slate-950/70 via-slate-950/30 to-slate-950/55 pointer-events-none z-0" />

      <div className="relative z-10 flex-1 grid lg:grid-cols-[1.25fr_0.75fr] xl:grid-cols-[1.35fr_0.65fr] min-h-[calc(100vh-6px)]">
        {/* Left Side: Stately Government Theme Banner (Featuring Indian Parliament) */}
        <div className="hidden lg:flex flex-col justify-between relative overflow-hidden p-10 xl:p-14 text-white">
          {/* Subtle Architectural Grid & Glow */}
          <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
          <div className="absolute -top-24 -left-24 size-96 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 size-96 rounded-full bg-emerald-500/15 blur-3xl" />

          {/* Top Brand & Emblem */}
          <div className="relative z-10 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3.5 group drop-shadow-md">
              <div className="size-16 shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#FF9933] via-white to-[#138808] shadow-lg group-hover:scale-105 transition-transform duration-200">
                <img
                  src="/images/sarvjan-sathi-logo.png"
                  alt="Sarvjan Sathi Emblem"
                  className="size-full rounded-full object-cover bg-white"
                />
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black font-serif tracking-tight text-white drop-shadow-sm">
                    {locale === "hi" ? "सर्वजन साथी" : "Sarvjan Sathi"}
                  </span>
                  <span className="rounded bg-emerald-500/25 px-2 py-0.5 text-[10px] font-bold text-emerald-200 border border-emerald-400/40 uppercase tracking-wide backdrop-blur-xs">
                    {locale === "hi" ? "भारत सरकार" : "Govt of India"}
                  </span>
                </div>
                <p className="text-xs text-slate-200 font-medium mt-0.5 drop-shadow-xs">
                  {t("brand.subTitle")}
                </p>
                <p className="text-[11px] font-serif font-bold text-amber-300 mt-0.5 tracking-wide drop-shadow-xs">
                  “{t("gov.sanskritMotto")}”
                </p>
              </div>
            </Link>
          </div>

          {/* Middle: Feature Value Highlights */}
          <div className="relative z-10 my-8 space-y-6 max-w-lg">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-950/40 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
                <Sparkles className="size-3.5 text-emerald-400" />
                {locale === "hi" ? "एकल नागरिक पहचान • डिजिटल सेवा" : "Unified Citizen Identity • Digital Seva"}
              </span>
              <h2 className="text-2xl xl:text-3xl font-bold font-serif leading-tight text-white drop-shadow-md">
                {locale === "hi"
                  ? "एक नागरिक। एक पोर्टल। समस्त सरकारी सेवाएं।"
                  : "One Citizen. One Platform. Connected Government Services."}
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed drop-shadow-sm">
                {locale === "hi"
                  ? "सर्वजन साथी पर एक बार प्रमाणित होकर सभी केंद्र एवं राज्य सरकारी मंत्रालयों की सेवाओं, छात्रवृत्तियों और प्रपत्रों तक निर्बाध पहुंच प्राप्त करें।"
                  : "Authenticate once and access all central and state government department schemes, scholarships, and auto-fill forms with cryptographic consent."}
              </p>
            </div>

            {/* 3 Value Badges */}
            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-white/20 bg-slate-900/40 p-3.5 backdrop-blur-md shadow-sm">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/30 text-blue-200 border border-blue-400/40">
                  <UserCheck className="size-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">
                    {locale === "hi" ? "एकल लॉगिन (Single Sign-On)" : "Single Sign-On across Ministries"}
                  </h3>
                  <p className="text-[11px] text-slate-200 mt-0.5">
                    {locale === "hi"
                      ? "बार-बार पहचान प्रमाण पत्र अपलोड करने की आवश्यकता नहीं।"
                      : "No need to repeatedly upload certificates to different department portals."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/20 bg-slate-900/40 p-3.5 backdrop-blur-md shadow-sm">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/30 text-emerald-200 border border-emerald-400/40">
                  <ShieldCheck className="size-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">
                    {locale === "hi" ? "क्रिप्टोग्राफिक सुरक्षा (SHA-256)" : "Cryptographic Security (SHA-256)"}
                  </h3>
                  <p className="text-[11px] text-slate-200 mt-0.5">
                    {locale === "hi"
                      ? "सभी जारी प्रमाण पत्र एवं दस्तावेज़ डिजिटल हस्ताक्षर युक्त एवं सत्यापन योग्य हैं।"
                      : "All issued certificates feature tamper-proof SHA-256 seals & digital signatures."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/20 bg-slate-900/40 p-3.5 backdrop-blur-md shadow-sm">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/30 text-amber-200 border border-amber-400/40">
                  <Lock className="size-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">
                    {locale === "hi" ? "नागरिक सहमति आधारित गोपनीयता" : "Consent-Based Citizen Privacy"}
                  </h3>
                  <p className="text-[11px] text-slate-200 mt-0.5">
                    {locale === "hi"
                      ? "आपकी अनुमति के बिना कोई भी विभाग आपका व्यक्तिगत डेटा नहीं देख सकता।"
                      : "No department can view your data without explicit, revocable consent."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Badge & Accreditation */}
          <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/15 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <span className="text-base">🇮🇳</span>
              <span className="font-serif text-[11px] text-amber-300 font-medium drop-shadow-xs">
                {t("digitalIndia.title")}
              </span>
            </div>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
              Sovereign Portal
            </span>
          </div>
        </div>

        {/* Right Side: Login Card Container (Shifted right-most & semi-transparent) */}
        <div className="flex flex-col justify-between p-3 sm:p-6 lg:py-8 lg:pr-8 xl:pr-14 lg:pl-0">
          {/* Top Bar inside Login Page */}
          <div className="flex items-center justify-between w-full max-w-md ml-auto mr-0 mb-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white transition-colors drop-shadow-xs bg-slate-900/50 hover:bg-slate-900/70 px-3 py-1.5 rounded-full border border-white/20 backdrop-blur-sm"
            >
              <ArrowLeft className="size-3.5" />
              <span>{locale === "hi" ? "मुख्य पृष्ठ पर वापस" : "Back to Home"}</span>
            </Link>

            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-white/30 dark:border-slate-700 shadow-sm hover:bg-white dark:hover:bg-slate-900"
                >
                  <Globe className="size-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px]">{currentLang.nativeName}</span>
                  <ChevronDown className="size-2.5 text-slate-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36 backdrop-blur-md bg-white/95 dark:bg-slate-900/95">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLocale(lang.code)}
                    className={`text-xs py-1.5 cursor-pointer ${
                      locale === lang.code ? "bg-emerald-50 text-emerald-800 font-bold dark:bg-emerald-950 dark:text-emerald-300" : ""
                    }`}
                  >
                    {lang.nativeName} ({lang.name})
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Form Content Area: shifted right-most */}
          <div className="w-full max-w-md ml-auto mr-0 my-auto">
            {/* Mobile-only Logo */}
            <div className="lg:hidden flex items-center justify-center gap-2 mb-4">
              <div className="size-11 rounded-full p-0.5 bg-gradient-to-tr from-[#FF9933] via-white to-[#138808] shadow-xs">
                <img
                  src="/images/sarvjan-sathi-logo.png"
                  alt="Sarvjan Sathi Emblem"
                  className="size-full rounded-full object-cover bg-white"
                />
              </div>
              <div>
                <span className="text-lg font-bold font-serif text-white drop-shadow-sm">
                  {locale === "hi" ? "सर्वजन साथी" : "Sarvjan Sathi"}
                </span>
                <p className="text-[9px] text-slate-200 font-medium">
                  {t("brand.subTitle")}
                </p>
              </div>
            </div>

            {/* Content Container: Semi-transparent glassmorphic card */}
            <div className="rounded-2xl border border-white/40 dark:border-white/20 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-4 sm:p-7 shadow-2xl">
              <div className="space-y-1 mb-6">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground font-serif">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-muted-foreground leading-relaxed">{subtitle}</p>}
              </div>
              {children}
            </div>
          </div>

          {/* Bottom Footer Note */}
          <div className="text-center text-[11px] text-slate-200 drop-shadow-xs w-full max-w-md ml-auto mr-0 mt-6 pt-4 border-t border-white/20">
            <p>
              {locale === "hi"
                ? "राष्ट्रीय ई-गवर्नेंस प्रभाग (NeGD) • डिजिटल भारत पहल"
                : "National e-Governance Division (NeGD) • Digital India Initiative"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
