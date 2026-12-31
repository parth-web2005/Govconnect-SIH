import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Globe,
  Languages,
  Moon,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { config } from "@/config";
import { useAuth, homeForRole } from "@/context/AuthContext";
import { useLanguage, type Locale } from "@/i18n";
import { QuickAccessMenu } from "./QuickAccessMenu";

export function GovHeader() {
  const { isAuthenticated, role, session } = useAuth();
  const { locale, setLocale, t, languages } = useLanguage();
  const [fontSize, setFontSize] = useState<"normal" | "large" | "larger">("normal");
  const [isDark, setIsDark] = useState(false);
  const [currentNoticeIndex, setCurrentNoticeIndex] = useState(0);
  const [quickAccessOpen, setQuickAccessOpen] = useState(false);

  const NOTICES = [
    {
      id: "1",
      tag: "छात्रवृत्ति / SCHOLARSHIP",
      title:
        locale === "hi"
          ? "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) 2026-27 आवेदन प्रारंभ — प्री एवं पोस्ट मैट्रिक"
          : "National Scholarship Portal (NSP) 2026-27 Applications Open — Post-Matric & Pre-Matric",
      link: "/citizen/forms",
    },
    {
      id: "2",
      tag: "परिपत्र / CIRCULAR",
      title:
        locale === "hi"
          ? "राष्ट्रीय खाद्य सुरक्षा (NFSA) राशन कार्ड ई-केवाईसी सत्यापन अंतिम तिथि 30 नवंबर तक विस्तारित"
          : "NFSA Ration Card e-KYC Verification Deadline Extended till 30th November",
      link: "/citizen/services",
    },
    {
      id: "3",
      tag: "रोज़गार / RECRUITMENT",
      title:
        locale === "hi"
          ? "राष्ट्रीय करियर सेवा (NCS) वृहद रोज़गार मेला — 5,000+ सत्यापित सरकारी एवं निजी पद"
          : "National Career Service (NCS) Mega Rozgar Mela — 5,000+ Verified Vacancies",
      link: "/services",
    },
    {
      id: "4",
      tag: "कल्याण / WELFARE",
      title:
        locale === "hi"
          ? "आयुष्मान वरिष्ठ नागरिक 70+ स्वास्थ्य सुरक्षा कार्ड (₹5 लाख निःशुल्क उपचार) प्रारंभ"
          : "Ayushman Vayoshri Senior Citizen Healthcare Card (₹5 Lakh Free Cover) Live",
      link: "/citizen/forms",
    },
  ];

  // Rotate ticker notices every 5.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentNoticeIndex((prev) => (prev + 1) % NOTICES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [NOTICES.length]);

  const handleFontSize = (size: "normal" | "large" | "larger") => {
    setFontSize(size);
    if (size === "normal") document.documentElement.style.fontSize = "16px";
    if (size === "large") document.documentElement.style.fontSize = "17.5px";
    if (size === "larger") document.documentElement.style.fontSize = "19px";
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  const activeNotice = NOTICES[currentNoticeIndex] || NOTICES[0]!;
  const currentLang = languages.find((l) => l.code === locale) || languages[0]!;

  return (
    <div className="w-full select-none bg-background">
      {/* 1. Indian National Tricolor Ribbon */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808]" />

      {/* 2. Official Government of India Top Utility Bar */}
      <div className="border-b border-slate-800 bg-slate-950 text-slate-200 text-xs py-1 px-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          {/* Left: Emblem & National Title */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5">
              <span className="flex size-4.5 items-center justify-center rounded-full bg-amber-500/20 text-[10px] text-amber-400 border border-amber-500/30">
                🏛️
              </span>
              <span className="font-semibold tracking-wide text-slate-100 text-[11px] sm:text-xs">
                {t("gov.hindiTitle")} | {t("gov.title")}
              </span>
            </div>
            <span className="hidden text-slate-600 sm:inline">|</span>
            <span className="hidden text-[10px] sm:text-[11px] text-amber-400/90 font-serif md:inline font-medium">
              {t("gov.satyameva")}
            </span>
            <span className="hidden text-slate-600 md:inline">|</span>
            <span className="hidden text-[11px] text-slate-400 lg:inline">
              {t("gov.subTitle")}
            </span>
          </div>

          {/* Center: Sanskrit Motto Badge */}
          <div className="hidden xl:flex items-center gap-1.5 rounded-full bg-slate-900/90 px-3 py-0.5 border border-slate-800 shadow-xs">
            <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
              {t("gov.mottoLabel")}
            </span>
            <span className="font-serif font-bold text-amber-300 tracking-wide text-[11px]">
              “{config.sanskritMotto}”
            </span>
          </div>

          {/* Right: Language Selector, Accessibility & Helpline */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Toll Free Helpline */}
            <div className="hidden sm:flex items-center gap-1 text-slate-300 text-[11px]">
              <PhoneCall className="size-3 text-emerald-400" />
              <span className="font-mono">{t("gov.tollFree")}</span>
            </div>

            {/* Skip to Content */}
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:static focus:px-2 focus:py-0.5 focus:rounded focus:bg-primary focus:text-white text-[11px]"
            >
              {t("gov.skipToMain")}
            </a>

            {/* Font Size Adjusters */}
            <div className="flex items-center gap-0.5 rounded bg-slate-900 px-1.5 py-0.5 border border-slate-800">
              <button
                type="button"
                onClick={() => handleFontSize("normal")}
                title="Normal text size"
                className={`px-1 text-[10px] font-bold ${fontSize === "normal" ? "text-amber-400" : "text-slate-400 hover:text-white"}`}
              >
                A-
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => handleFontSize("large")}
                title="Large text size"
                className={`px-1 text-[10.5px] font-bold ${fontSize === "large" ? "text-amber-400" : "text-slate-400 hover:text-white"}`}
              >
                A
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => handleFontSize("larger")}
                title="Larger text size"
                className={`px-1 text-[11.5px] font-bold ${fontSize === "larger" ? "text-amber-400" : "text-slate-400 hover:text-white"}`}
              >
                A+
              </button>
            </div>

            {/* PROMINENT LANGUAGE SELECTOR RIGHT AT THE FRONT */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1 rounded bg-emerald-950/80 px-2 py-0.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900 border border-emerald-700/50 shadow-xs transition-colors"
                  title="Change Language / भाषा बदलें"
                >
                  <Globe className="size-3 text-emerald-400" />
                  <span className="text-[11px] font-medium">{currentLang.nativeName}</span>
                  <ChevronDown className="size-2.5 text-emerald-400 opacity-70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 bg-slate-900 text-slate-100 border-slate-800">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLocale(lang.code)}
                    className={`flex items-center justify-between cursor-pointer text-xs py-1.5 ${
                      locale === lang.code ? "bg-emerald-800/50 text-emerald-300 font-bold" : "hover:bg-slate-800"
                    }`}
                  >
                    <span>{lang.nativeName}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{lang.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Dark / Light Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex size-6 items-center justify-center rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
              title={t("gov.toggleTheme")}
            >
              {isDark ? <Sun className="size-3 text-amber-400" /> : <Moon className="size-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Live Breaking Government Notice & Scholarship Ticker (Clean, Non-Overlapping) */}
      <div className="border-b border-emerald-800/40 bg-emerald-950 text-emerald-100 px-3 sm:px-6 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span className="flex items-center gap-1 rounded bg-emerald-700 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-white shadow-xs">
              <span className="size-1.5 rounded-full bg-amber-400 animate-ping" />
              {t("ticker.flashNotice")}
            </span>
            <Badge variant="outline" className="border-emerald-500/40 text-emerald-300 text-[10px] hidden md:inline-flex py-0">
              {activeNotice.tag}
            </Badge>
          </div>

          <div className="flex-1 truncate text-[11px] sm:text-xs">
            <Link
              to={activeNotice.link}
              className="inline-flex items-center gap-1 hover:underline font-medium text-emerald-100 hover:text-white transition-colors"
            >
              <span>{activeNotice.title}</span>
              <ChevronRight className="size-3.5 shrink-0 text-emerald-400" />
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/citizen/notifications"
              className="text-[11px] font-medium text-emerald-300 hover:text-white underline underline-offset-2 flex items-center gap-1"
            >
              <Bell className="size-3" />
              <span className="hidden sm:inline">{t("ticker.noticeHub")}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Main Navigation Header (Solid Background, Z-Index 50, Never Overlaps) */}
      <header className="sticky top-0 z-50 border-b bg-card/100 dark:bg-slate-900/100 shadow-sm">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
          {/* Brand with Official Round Emblem Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group" aria-label="Sarvjan Saathi Home">
            {/* Official Logo Image */}
            <div className="relative size-13 sm:size-14 shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#FF9933] via-white to-[#138808] shadow-md group-hover:scale-105 transition-transform duration-200">
              <img
                src="/images/sarvjan-sathi-logo.png"
                alt="Sarvjan Sathi Emblem"
                className="size-full rounded-full object-cover bg-white"
              />
            </div>

            {/* Brand Titles & Tagline */}
            <div className="flex flex-col justify-center">
              <div className="flex items-baseline gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-foreground font-serif">
                  {locale === "hi" ? "सर्वजन साथी" : "Sarvjan Sathi"}
                </span>
                {locale !== "hi" && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 font-serif">
                    (सर्वजन साथी)
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-muted-foreground font-medium leading-tight">
                {t("brand.subTitle")}
              </p>
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-emerald-800 dark:text-emerald-400 mt-0.5">
                <span className="text-amber-600 dark:text-amber-400">
                  {locale === "hi" ? "एक पोर्टल" : "One Portal"}
                </span>
                <span className="text-muted-foreground">|</span>
                <span className="text-primary">
                  {locale === "hi" ? "सभी सेवाएं" : "All Services"}
                </span>
                <span className="text-muted-foreground">|</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {locale === "hi" ? "आपके लिए" : "For You"}
                </span>
              </div>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              activeProps={{ className: "bg-primary/10 text-primary font-bold" }}
              className="rounded-md px-3 py-2 text-xs xl:text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {t("nav.home")}
            </Link>
            <Link
              to="/services"
              activeProps={{ className: "bg-primary/10 text-primary font-bold" }}
              className="rounded-md px-3 py-2 text-xs xl:text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {t("nav.services")}
            </Link>
            <Link
              to="/citizen/forms"
              activeProps={{ className: "bg-primary/10 text-primary font-bold" }}
              className="rounded-md px-3 py-2 text-xs xl:text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {t("nav.autoFill")}
            </Link>
            <Link
              to="/verify"
              search={{ id: "" }}
              activeProps={{ className: "bg-primary/10 text-primary font-bold" }}
              className="rounded-md px-3 py-2 text-xs xl:text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                <ShieldCheck className="size-3.5" />
                {t("nav.verify")}
              </span>
            </Link>
            <Link
              to="/departments"
              activeProps={{ className: "bg-primary/10 text-primary font-bold" }}
              className="rounded-md px-3 py-2 text-xs xl:text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {t("nav.departments")}
            </Link>
            <Link
              to="/how-it-works"
              activeProps={{ className: "bg-primary/10 text-primary font-bold" }}
              className="rounded-md px-3 py-2 text-xs xl:text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {t("nav.howItWorks")}
            </Link>
          </nav>

          {/* Right Actions: Quick Access Hub & Auth */}
          <div className="flex items-center gap-2">
            {/* Quick Access Menu Trigger */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setQuickAccessOpen(true)}
              className="gap-1.5 border-emerald-600/30 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300 font-bold text-xs h-9 px-2.5 sm:px-3"
            >
              <Sparkles className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">{t("nav.quickAccess")}</span>
              <span className="sm:hidden">Hub</span>
            </Button>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <Button asChild size="sm" className="bg-primary text-white gap-1.5 text-xs h-9 px-3">
                <Link to={homeForRole(role)}>
                  <CheckCircle2 className="size-3.5" />
                  <span>{session?.user.name?.split(" ")[0] || t("nav.dashboard")}</span>
                </Link>
              </Button>
            ) : (
              <div className="flex items-center gap-1.5">
                <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex text-xs h-9 px-3">
                  <Link to="/auth/login">{t("nav.signIn")}</Link>
                </Button>
                <Button asChild size="sm" className="bg-primary text-white text-xs h-9 px-3 font-semibold shadow-xs">
                  <Link to="/auth/register">{t("nav.register")}</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Quick Access Modal */}
      <QuickAccessMenu open={quickAccessOpen} onOpenChange={setQuickAccessOpen} />
    </div>
  );
}
