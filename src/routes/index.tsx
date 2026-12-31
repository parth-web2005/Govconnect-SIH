import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Database,
  FileCheck,
  FilePenLine,
  Fingerprint,
  FolderLock,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/layouts/PublicLayout";
import { DemoBadge } from "@/components/common/DemoBadge";
import { useLanguage } from "@/i18n";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sarvjan Saathi (सर्वजन साथी) — Unified Government Services & Interoperability Portal" },
      {
        name: "description",
        content:
          "सर्वजन हिताय सर्वजन सुखाय — Single window citizen portal. Instant document issuance with QR verification and 1-click auto-fill.",
      },
      { property: "og:title", content: "Sarvjan Saathi (सर्वजन साथी) — Unified Citizen Services" },
      {
        property: "og:description",
        content:
          "Single window citizen portal, instant cryptographic document issuance, SHA-256 verification, and seamless cross-department interoperability.",
      },
    ],
  }),
  component: Landing,
});

export function Landing() {
  const { locale, t } = useLanguage();

  const POPULAR_SERVICES = [
    {
      title: t("popular.card1Title"),
      desc: t("popular.card1Desc"),
      icon: UserCheck,
      link: "/citizen/locker",
      color: "bg-blue-50/80 border-blue-200/80 text-blue-800 dark:bg-blue-950/40 dark:border-blue-800/50 dark:text-blue-300",
    },
    {
      title: t("popular.card2Title"),
      desc: t("popular.card2Desc"),
      icon: FilePenLine,
      link: "/citizen/forms",
      color: "bg-emerald-50/80 border-emerald-200/80 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/50 dark:text-emerald-300",
    },
    {
      title: t("popular.card3Title"),
      desc: t("popular.card3Desc"),
      icon: FolderLock,
      link: "/citizen/locker",
      color: "bg-purple-50/80 border-purple-200/80 text-purple-800 dark:bg-purple-950/40 dark:border-purple-800/50 dark:text-purple-300",
    },
    {
      title: t("popular.card4Title"),
      desc: t("popular.card4Desc"),
      icon: ShieldCheck,
      link: "/citizen/applications",
      color: "bg-amber-50/80 border-amber-200/80 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800/50 dark:text-amber-300",
    },
    {
      title: t("popular.card5Title"),
      desc: t("popular.card5Desc"),
      icon: Database,
      link: "/departments",
      color: "bg-teal-50/80 border-teal-200/80 text-teal-800 dark:bg-teal-950/40 dark:border-teal-800/50 dark:text-teal-300",
    },
    {
      title: t("popular.card6Title"),
      desc: t("popular.card6Desc"),
      icon: Users,
      link: "/help",
      color: "bg-rose-50/80 border-rose-200/80 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800/50 dark:text-rose-300",
    },
  ];

  return (
    <PublicLayout>
      {/* 1. Stately Government Hero Section (Featuring Indian Parliament & Rashtrapati Bhavan - Flag Hidden) */}
      <section
        className="relative overflow-hidden border-b bg-background py-6 sm:py-10"
        style={{ zoom: 1.1 }}
      >
        {/* Photographic Indian Parliament Background (Zoomed & Positioned so Flag is completely hidden and Parliament is in the center) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
          <img
            src="/images/parliament-hero.jpg"
            alt="Parliament of India and Rashtrapati Bhavan"
            className="size-full object-cover object-[28%_center] scale-115 lg:scale-125 opacity-95"
          />
          {/* Subtle blend & lighting gradients ensuring left text readability while showcasing Parliament */}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent lg:via-background/15" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent" />
          <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-background/40 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] items-center">
          {/* Left Column: Authoritative Government Headline & Feature Pills */}
          <div className="space-y-5">
            {/* National Identity Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-white/60 dark:bg-slate-900/60 px-3 py-1 font-serif text-xs font-bold tracking-wide text-primary shadow-xs backdrop-blur-xs">
                🏛️ {t("gov.hindiTitle")} | {t("gov.title")}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-500/15 px-3 py-1 font-serif text-xs font-bold text-emerald-800 dark:text-emerald-300 shadow-2xs backdrop-blur-xs">
                “{t("gov.sanskritMotto")}”
              </span>
              <DemoBadge />
            </div>

            {/* Authoritative Headline */}
            <h1 className="text-3xl leading-[1.15] font-black tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl lg:text-5xl font-serif">
              <span className="text-slate-900 dark:text-white">{t("hero.headlinePart1")}</span>
              <br />
              <span className="text-primary font-sans">{t("hero.headlinePart2")}</span>
            </h1>

            {/* Initiative Subheadline */}
            <p className="max-w-xl text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
              {t("hero.subheadline")}
            </p>

            {/* 4 Feature Pills Matching Reference Image */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <Link
                to="/citizen/forms"
                className="group flex flex-col items-center text-center p-2.5 rounded-xl border border-slate-200/80 bg-white/60 dark:border-slate-800/80 dark:bg-slate-900/60 backdrop-blur-xs shadow-2xs hover:shadow-xs hover:border-primary/40 hover:-translate-y-0.5 transition-all"
              >
                <div className="size-8 rounded-lg bg-blue-50/80 text-blue-700 dark:bg-blue-950/80 dark:text-blue-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <FilePenLine className="size-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {t("hero.pill1")}
                </span>
              </Link>

              <Link
                to="/citizen/locker"
                className="group flex flex-col items-center text-center p-2.5 rounded-xl border border-slate-200/80 bg-white/60 dark:border-slate-800/80 dark:bg-slate-900/60 backdrop-blur-xs shadow-2xs hover:shadow-xs hover:border-primary/40 hover:-translate-y-0.5 transition-all"
              >
                <div className="size-8 rounded-lg bg-emerald-50/80 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <UserCheck className="size-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {t("hero.pill2")}
                </span>
              </Link>

              <Link
                to="/citizen/locker"
                className="group flex flex-col items-center text-center p-2.5 rounded-xl border border-slate-200/80 bg-white/60 dark:border-slate-800/80 dark:bg-slate-900/60 backdrop-blur-xs shadow-2xs hover:shadow-xs hover:border-primary/40 hover:-translate-y-0.5 transition-all"
              >
                <div className="size-8 rounded-lg bg-purple-50/80 text-purple-700 dark:bg-purple-950/80 dark:text-purple-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <FileCheck className="size-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {t("hero.pill3")}
                </span>
              </Link>

              <Link
                to="/citizen/locker"
                className="group flex flex-col items-center text-center p-2.5 rounded-xl border border-slate-200/80 bg-white/60 dark:border-slate-800/80 dark:bg-slate-900/60 backdrop-blur-xs shadow-2xs hover:shadow-xs hover:border-primary/40 hover:-translate-y-0.5 transition-all"
              >
                <div className="size-8 rounded-lg bg-teal-50/80 text-teal-700 dark:bg-teal-950/80 dark:text-teal-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                  <FolderLock className="size-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {t("hero.pill4")}
                </span>
              </Link>
            </div>

            {/* CTAs with clear visibility */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold shadow-md">
                <Link to="/services">
                  {t("hero.btnExplore")} <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-teal-600/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xs text-teal-900 dark:text-teal-200 font-bold hover:bg-teal-500/20 shadow-2xs">
                <Link to="/verify" search={{ id: "" }}>
                  <QrCode className="mr-1.5 size-4" /> {t("hero.btnVerify")}
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="font-bold bg-white/70 dark:bg-slate-800/70 backdrop-blur-xs text-slate-900 dark:text-slate-100 shadow-2xs">
                <Link to="/demo">
                  <BadgeCheck className="mr-1.5 size-4 text-emerald-600" /> {t("hero.btnDemo")}
                </Link>
              </Button>
            </div>

            {/* Quick Metrics */}
            <dl className="grid max-w-lg grid-cols-4 gap-3 border-t border-slate-200/80 dark:border-slate-800 pt-3">
              {[
                ["6", locale === "hi" ? "नागरिक खिड़कियां" : "Target Windows"],
                ["5", locale === "hi" ? "संबद्ध विभाग" : "Depts Connected"],
                ["100%", locale === "hi" ? "SHA-256 सुरक्षित" : "SHA-256 Verified"],
                ["1-Click", locale === "hi" ? "स्वतः-भरण" : "Auto-Fill Engine"],
              ].map(([val, lbl]) => (
                <div key={lbl}>
                  <dt className="font-mono text-lg font-black text-primary">{val}</dt>
                  <dd className="text-[11px] text-muted-foreground leading-tight">{lbl}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Column: Official Login Card (Shifted right-most with 50-60% opacity) */}
          <div className="w-full max-w-sm lg:max-w-md ml-auto mr-0">
            <div className="rounded-2xl border border-white/50 dark:border-slate-700/60 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-5 sm:p-6 shadow-xl space-y-4">
              {/* Card Header */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-serif">
                    {t("loginCard.title")}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("loginCard.subtitle")}
                </p>
              </div>

              {/* Login Buttons with 50-60% opacity & crisp readable text */}
              <div className="space-y-2.5">
                {/* Button 1: Login with Digital Seva */}
                <Button
                  asChild
                  size="lg"
                  className="w-full bg-[#1A365D]/65 hover:bg-[#1A365D]/85 text-white font-bold justify-between h-11 shadow-sm backdrop-blur-xs border border-white/30"
                >
                  <Link to="/auth/login">
                    <span className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-full bg-white/25 text-sm">
                        👤
                      </span>
                      <span>{t("loginCard.btnDigitalSeva")}</span>
                    </span>
                    <ChevronRight className="size-4" />
                  </Link>
                </Button>

                {/* Button 2: Login with Aadhaar */}
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full bg-white/65 dark:bg-slate-800/65 border-slate-300 dark:border-slate-700 hover:bg-white/85 dark:hover:bg-slate-800/85 justify-between h-11 font-bold text-slate-900 dark:text-slate-100 backdrop-blur-xs shadow-xs"
                >
                  <Link to="/auth/login">
                    <span className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400">
                        <Fingerprint className="size-4" />
                      </span>
                      <span>{t("loginCard.btnAadhaar")}</span>
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Link>
                </Button>
              </div>

              {/* Register Link */}
              <div className="text-center pt-1 border-t border-slate-200/60 dark:border-slate-800">
                <Link
                  to="/auth/register"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <UserCheck className="size-3.5" />
                  <span>{t("loginCard.newUser")}</span>
                  <ArrowRight className="size-3" />
                </Link>
              </div>

              {/* Sovereign Security & Verification Trust Seal */}
              <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/50 p-3 border border-emerald-300/70 dark:border-emerald-800/60 backdrop-blur-xs space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    {locale === "hi" ? "संप्रभु सुरक्षा एवं ई-प्रमाणीकरण" : "Sovereign e-Governance Protocol"}
                  </span>
                  <Badge variant="outline" className="text-[10px] border-emerald-500/50 py-0 bg-white/70 dark:bg-slate-900/70 text-emerald-700 dark:text-emerald-300">
                    256-bit SSL
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  {locale === "hi"
                    ? "यूआईडीएआई और डिजिलॉकर अनुपालन। सभी क्रेडेंशियल एवं पासवर्ड SHA-256 सुरक्षित हैं।"
                    : "UIDAI & DigiLocker compliant. All passwords cryptographically hashed with salted SHA-256."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Services Section (Matching Reference Image) */}
      <section className="border-b bg-white dark:bg-slate-950 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-serif">
                {t("popular.title")}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                {t("popular.subtitle")}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-primary hover:underline"
            >
              <span>{t("popular.viewAll")}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* Cards Grid: 6 Popular Services + 1 Digital India Badge Card */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-stretch">
            {POPULAR_SERVICES.map((svc) => (
              <Link
                key={svc.title}
                to={svc.link}
                className={`group flex flex-col justify-between p-5 rounded-xl border ${svc.color} hover:shadow-md hover:-translate-y-1 transition-all duration-200`}
              >
                <div className="space-y-3">
                  <div className="size-10 rounded-lg bg-white/90 dark:bg-slate-900/90 shadow-2xs flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svc.icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {svc.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      {svc.desc}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-end text-xs font-bold opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                  <ArrowRight className="size-4" />
                </div>
              </Link>
            ))}

            {/* Digital India | Secure India Card (Matching Reference Image) */}
            <div className="flex flex-col justify-between p-5 rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white dark:border-slate-800 dark:from-slate-900 dark:to-slate-950 sm:col-span-2 lg:col-span-3 xl:col-span-2 shadow-2xs">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🇮🇳</span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                      {t("digitalIndia.title")}
                    </h3>
                  </div>
                  <span className="font-serif text-xs font-bold text-amber-600 dark:text-amber-400">
                    सत्यमेव जयते
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t("digitalIndia.subtitle")}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-center">
                <div className="space-y-1">
                  <ShieldCheck className="size-4 mx-auto text-emerald-600" />
                  <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{t("digitalIndia.item1")}</p>
                </div>
                <div className="space-y-1 border-x border-slate-200/80 dark:border-slate-800">
                  <Lock className="size-4 mx-auto text-blue-600" />
                  <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{t("digitalIndia.item2")}</p>
                </div>
                <div className="space-y-1">
                  <BadgeCheck className="size-4 mx-auto text-teal-600" />
                  <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{t("digitalIndia.item3")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
