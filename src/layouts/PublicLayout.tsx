import { Link } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { GovHeader } from "@/components/common/GovHeader";
import { NotificationPermissionModal } from "@/components/common/NotificationPermissionModal";
import { DemoBadge } from "@/components/common/DemoBadge";
import { config } from "@/config";
import { useLanguage } from "@/i18n";

export function Brand({ inverted = false }: { inverted?: boolean }) {
  const { locale, t } = useLanguage();

  return (
    <Link to="/" className="flex items-center gap-3 group" aria-label="Sarvjan Saathi home">
      <div className="size-11 shrink-0 rounded-full p-0.5 bg-gradient-to-tr from-[#FF9933] via-white to-[#138808] shadow-xs group-hover:scale-105 transition-transform">
        <img
          src="/images/sarvjan-sathi-logo.png"
          alt="Sarvjan Sathi Emblem"
          className="size-full rounded-full object-cover bg-white"
        />
      </div>
      <div className="leading-tight">
        <div className="flex items-baseline gap-1.5">
          <span className={`block text-base font-black tracking-tight font-serif ${inverted ? "text-sidebar-foreground" : "text-foreground"}`}>
            {locale === "hi" ? "सर्वजन साथी" : "Sarvjan Sathi"}
          </span>
          {locale !== "hi" && (
            <span className="text-[11px] font-serif text-emerald-700 dark:text-emerald-400">
              ({config.hindiName})
            </span>
          )}
        </div>
        <span className="block text-[10px] text-muted-foreground font-medium">
          {t("brand.subTitle")}
        </span>
        <span className="block text-[10px] font-serif font-semibold text-emerald-700 dark:text-emerald-400">
          “{config.sanskritMotto}”
        </span>
      </div>
    </Link>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const { locale, t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground text-xs"
      >
        {t("gov.skipToMain")}
      </a>

      {/* Official Government Header with Tricolor ribbon & Sanskrit Motto */}
      <GovHeader />

      <main id="main" className="flex-1">
        {children}
      </main>

      {/* Login Notification Permission Modal */}
      <NotificationPermissionModal />

      {/* Official Government of India Footer */}
      <footer className="border-t bg-surface/90 text-foreground">
        {/* Tricolor Ribbon */}
        <div className="h-1 w-full bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808]" />

        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div className="space-y-3">
            <Brand />
            <p className="text-xs text-muted-foreground leading-relaxed">
              {locale === "hi"
                ? "सर्वजन साथी — केंद्र एवं राज्य सरकारों के समस्त विभागों को जोड़ने वाला संप्रभु डिजिटल सेवा एवं अंतर-संचालनीयता प्रवेशद्वार।"
                : "Sarvjan Sathi — National Sovereign Interoperability Gateway connecting existing government department systems."}
            </p>
            <p className="text-xs font-serif text-emerald-700 dark:text-emerald-400 font-semibold">
              “{config.sanskritMotto}”
            </p>
            <DemoBadge />
          </div>

          <FooterCol
            title={locale === "hi" ? "नागरिक खिड़कियां" : "Citizen Windows"}
            links={[
              { to: "/services", label: locale === "hi" ? "छात्र सुविधा (छात्रवृत्तियां)" : "Student Window (Scholarships)" },
              { to: "/services", label: locale === "hi" ? "युवा एवं किशोर (कौशल विकास)" : "Youth & Teenagers (PMKVY)" },
              { to: "/citizen/forms", label: locale === "hi" ? "महिला एवं बालिका योजनाएं" : "Girls & Women Schemes" },
              { to: "/citizen/forms", label: locale === "hi" ? "वरिष्ठ नागरिक (आयुष्मान 70+)" : "Senior Citizens (Ayushman)" },
              { to: "/services", label: locale === "hi" ? "रोज़गार एवं रोज़गार मेला" : "Jobs & Rozgar Mela" },
            ]}
          />

          <FooterCol
            title={locale === "hi" ? "संप्रभु सेवाएं" : "Sovereign Services"}
            links={[
              { to: "/verify", label: locale === "hi" ? "दस्तावेज़ सत्यापन (SHA-256)" : "Verify Document (SHA-256)" },
              { to: "/citizen/forms", label: locale === "hi" ? "1-क्लिक स्वतः-भरण प्रपत्र" : "1-Click Auto-Fill Forms" },
              { to: "/citizen/locker", label: locale === "hi" ? "डिजीलॉकर ड्राइव (GovLocker)" : "GovLocker Sovereign Vault" },
              { to: "/departments", label: locale === "hi" ? "संबद्ध सरकारी विभाग" : "Connected Departments" },
              { to: "/demo", label: locale === "hi" ? "लाइव 3-मिनट प्रदर्शन" : "Live 3-Minute Demo" },
            ]}
          />

          <FooterCol
            title={locale === "hi" ? "सहायता एवं नीतियां" : "Support & Legal"}
            links={[
              { to: "/help", label: locale === "hi" ? "नागरिक सहायता एवं प्रश्नोत्तरी" : "Help & Citizen FAQ" },
              { to: "/about", label: locale === "hi" ? "सर्वजन साथी के बारे में" : "About Sarvjan Saathi" },
              { to: "/how-it-works", label: locale === "hi" ? "यह कैसे कार्य करता है" : "How It Works" },
              { to: "/auth/login", label: locale === "hi" ? "अधिकारी / व्यवस्थापक लॉगिन" : "Officer / Admin Sign In" },
            ]}
          />
        </div>

        {/* Bottom Bar matching reference image */}
        <div className="border-t border-border/80 bg-slate-950 text-slate-400 py-4 px-4 text-xs">
          <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div>
              <span>{t("footer.rights")}</span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <Link to="/help" className="hover:text-white transition-colors">{t("footer.terms")}</Link>
              <span>|</span>
              <Link to="/help" className="hover:text-white transition-colors">{t("footer.privacy")}</Link>
              <span>|</span>
              <Link to="/help" className="hover:text-white transition-colors">{t("footer.help")}</Link>
              <span>|</span>
              <Link to="/help" className="hover:text-white transition-colors">{t("footer.contact")}</Link>
            </div>
            <div className="text-[11px] font-serif font-bold text-amber-400 tracking-wide">
              {t("footer.mottoNational")}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { to: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.to + l.label}>
            <Link
              to={l.to}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
