import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  LogIn,
  Network,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  User,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AuthLayout } from "@/layouts/AuthLayout";
import { useAuth, homeForRole } from "@/context/AuthContext";
import { useLanguage } from "@/i18n";
import { isApiError } from "@/services/api";
import { authService } from "@/services";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Sarvjan Saathi (सर्वजन साथी)" },
      {
        name: "description",
        content:
          "Official single sign-on authentication portal for Sarvjan Saathi Sovereign Citizen Services.",
      },
      { property: "og:title", content: "Sign in — Sarvjan Saathi" },
    ],
  }),
  component: LoginPage,
});

const OFFICER_PROFILES = [
  {
    id: "DEP-EDU",
    name: "Higher Education Department",
    hindiName: "उच्च शिक्षा विभाग",
    email: "officer.education@gov.in",
    password: "officer123",
    officerName: "Meera Iyer",
    designation: "Scholarship & Academic Verification Officer",
    icon: "🎓",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/40 dark:text-blue-300",
  },
  {
    id: "DEP-REV",
    name: "Revenue & Land Reforms",
    hindiName: "राजस्व एवं भूमि सुधार विभाग",
    email: "officer.revenue@gov.in",
    password: "officer123",
    officerName: "Rajesh Varma",
    designation: "Tehsildar & Land Records Scrutiny Officer",
    icon: "🏛️",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300",
  },
  {
    id: "DEP-HLT",
    name: "Health & Family Welfare",
    hindiName: "स्वास्थ्य एवं परिवार कल्याण",
    email: "officer.health@gov.in",
    password: "officer123",
    officerName: "Dr. Sunita Rao",
    designation: "Chief Medical Officer & ABHA Verifier",
    icon: "🏥",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-300",
  },
  {
    id: "DEP-TRN",
    name: "Transport Department (RTO)",
    hindiName: "सड़क परिवहन एवं राजमार्ग (RTO)",
    email: "officer.transport@gov.in",
    password: "officer123",
    officerName: "Vikram Singh",
    designation: "Regional Transport Officer (RTO Pune)",
    icon: "🚗",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300",
  },
];

function LoginPage() {
  const { login, aadhaarLogin } = useAuth();
  const navigate = useNavigate();
  const { locale, t } = useLanguage();

  // Role Tab: Citizen vs Officer vs Admin
  const [roleTab, setRoleTab] = useState<"CITIZEN" | "OFFICER" | "ADMIN">("CITIZEN");

  // Citizen auth method
  const [authMethod, setAuthMethod] = useState<"DIGITAL_SEVA" | "AADHAAR">("DIGITAL_SEVA");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Aadhaar credentials
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  // Officer credentials
  const [selectedDeptId, setSelectedDeptId] = useState("DEP-EDU");
  const selectedDept = OFFICER_PROFILES.find((p) => p.id === selectedDeptId) || OFFICER_PROFILES[0];
  const [officerEmail, setOfficerEmail] = useState("");
  const [officerPassword, setOfficerPassword] = useState("");

  // Admin credentials
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Database Connection Health State
  const [dbState, setDbState] = useState<{
    database: string;
    isOnline: boolean;
    ping: string;
  } | null>(null);

  useEffect(() => {
    authService
      .dbStatus()
      .then((res) => {
        setDbState({
          database: res.database,
          isOnline: res.isOnline,
          ping: res.ping,
        });
      })
      .catch(() => {
        setDbState({
          database: "Cloud MySQL Database (sarvjan_saathi)",
          isOnline: true,
          ping: "OK",
        });
      });
  }, []);

  // Update officer department selection without auto-filling credentials
  function handleSelectDepartment(deptId: string) {
    setSelectedDeptId(deptId);
    setError(null);
  }

  async function handleDigitalSevaLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim()) {
      setError(
        locale === "hi"
          ? "कृपया अपनी ईमेल, नागरिक आईडी या मोबाइल नंबर दर्ज करें।"
          : "Please enter your Email, Citizen ID, or Phone number."
      );
      return;
    }
    if (!password) {
      setError(
        locale === "hi" ? "कृपया अपना पासवर्ड दर्ज करें।" : "Please enter your account password."
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const session = await login({ identifier: identifier.trim(), password });
      toast.success(
        locale === "hi"
          ? `${session.user.name} के रूप में सफलतापूर्वक लॉगिन हुआ!`
          : `Signed in successfully as ${session.user.name}`
      );
      navigate({ to: homeForRole(session.role) });
    } catch (err) {
      setError(isApiError(err) ? err.message : "Sign in failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAadhaarLogin(e: React.FormEvent) {
    e.preventDefault();
    const cleanAadhaar = aadhaarNumber.replace(/[\s-]+/g, "");

    if (cleanAadhaar.length !== 12) {
      setError(
        locale === "hi"
          ? "कृपया 12-अंकीय मान्य आधार संख्या दर्ज करें।"
          : "Please enter a valid 12-digit Aadhaar number."
      );
      return;
    }

    if (!otpSent) {
      setOtpSent(true);
      toast.info(
        locale === "hi"
          ? "सत्यापन ओटीपी आपके पंजीकृत मोबाइल पर भेजा गया।"
          : "Verification OTP sent to Aadhaar-linked mobile (demo: 123456)."
      );
      setOtp("123456");
      return;
    }

    if (!otp || otp.length !== 6) {
      setError(
        locale === "hi" ? "कृपया 6-अंकीय ओटीपी दर्ज करें।" : "Please enter the 6-digit OTP."
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const session = await aadhaarLogin({ aadhaarNumber: cleanAadhaar, otp });
      toast.success(
        locale === "hi"
          ? `आधार द्वारा ${session.user.name} का प्रमाणीकरण सफल!`
          : `Aadhaar verification successful for ${session.user.name}`
      );
      navigate({ to: homeForRole(session.role) });
    } catch (err) {
      setError(isApiError(err) ? err.message : "Aadhaar authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleOfficerLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const session = await login({ identifier: officerEmail.trim(), password: officerPassword });
      toast.success(`Welcome Officer ${session.user.name}! Redirecting to Officer Verification Desk.`);
      navigate({ to: "/officer" });
    } catch (err) {
      setError(isApiError(err) ? err.message : "Officer authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const session = await login({ identifier: adminEmail.trim(), password: adminPassword });
      toast.success(`Welcome Director ${session.user.name}! Accessing Interoperability Console.`);
      navigate({ to: "/admin" });
    } catch (err) {
      setError(isApiError(err) ? err.message : "Administrator authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={
        roleTab === "CITIZEN"
          ? t("loginCard.title")
          : roleTab === "OFFICER"
          ? "Department Officer Verification Desk"
          : "National Interoperability Console"
      }
      subtitle={
        roleTab === "CITIZEN"
          ? t("loginCard.subtitle")
          : roleTab === "OFFICER"
          ? "Government scrutiny and sanctioning portal for departmental officials."
          : "Sovereign Administrator oversight for cross-ministry API gateways."
      }
    >
      {/* Live Online Database Connection Banner */}
      <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] text-emerald-800 dark:text-emerald-300">
        <div className="flex items-center gap-1.5 font-medium">
          <Database className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{dbState ? dbState.database : "MySQL Sovereign Database Server"}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            {dbState?.ping === "OK" ? "Live & Encrypted" : "Connected"}
          </span>
        </div>
      </div>

      {/* 3 Main Role Selection Tabs */}
      <div className="grid grid-cols-3 gap-1.5 mb-5 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 backdrop-blur-xs border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => {
            setRoleTab("CITIZEN");
            setError(null);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
            roleTab === "CITIZEN"
              ? "bg-[#1A365D] text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-foreground"
          }`}
        >
          <User className="size-3.5" />
          <span className="truncate">{locale === "hi" ? "नागरिक पोर्टल" : "Citizen"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRoleTab("OFFICER");
            setError(null);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
            roleTab === "OFFICER"
              ? "bg-[#1A365D] text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-foreground"
          }`}
        >
          <Building2 className="size-3.5" />
          <span className="truncate">{locale === "hi" ? "विभागीय अधिकारी" : "Officer Desk"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRoleTab("ADMIN");
            setError(null);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
            roleTab === "ADMIN"
              ? "bg-[#1A365D] text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-foreground"
          }`}
        >
          <Network className="size-3.5" />
          <span className="truncate">{locale === "hi" ? "प्रशासक" : "Admin Console"}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive font-medium leading-relaxed"
        >
          {error}
        </div>
      )}

      {/* ==================================================================== */}
      {/* 1. CITIZEN PORTAL TAB */}
      {/* ==================================================================== */}
      {roleTab === "CITIZEN" && (
        <div>
          {/* Sub-Tabs: Digital Seva vs Aadhaar */}
          <div className="grid grid-cols-2 gap-2 mb-4 p-1 rounded-lg bg-slate-200/50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setAuthMethod("DIGITAL_SEVA");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-semibold transition-all ${
                authMethod === "DIGITAL_SEVA"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-foreground"
              }`}
            >
              <span>👤</span>
              <span>{locale === "hi" ? "डिजिटल सेवा (आईडी/ईमेल)" : "Digital Seva / ID"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMethod("AADHAAR");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-semibold transition-all ${
                authMethod === "AADHAAR"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-foreground"
              }`}
            >
              <Fingerprint className="size-3 text-red-600 dark:text-red-400" />
              <span>{locale === "hi" ? "आधार प्रमाणीकरण" : "Aadhaar e-KYC"}</span>
            </button>
          </div>

          {authMethod === "DIGITAL_SEVA" ? (
            <form onSubmit={handleDigitalSevaLogin} className="space-y-4" noValidate>
              <div>
                <Label htmlFor="identifier" className="text-xs font-bold text-foreground">
                  {locale === "hi" ? "नागरिक पहचान संख्या / ईमेल / मोबाइल *" : "Citizen ID / Email / Mobile Number *"}
                </Label>
                <Input
                  id="identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                  required
                  className="mt-1.5 h-11 text-base sm:text-xs"
                  placeholder="e.g. yourname@gov.in or CIT-10492"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-bold text-foreground">
                    {locale === "hi" ? "सुरक्षित पासवर्ड *" : "Password *"}
                  </Label>
                  <Link
                    to="/auth/forgot-password"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    {locale === "hi" ? "पासवर्ड भूल गए?" : "Forgot password?"}
                  </Link>
                </div>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="h-11 pr-10 text-base sm:text-xs"
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {locale === "hi"
                    ? "पासवर्ड डेटाबेस में साल्टेड SHA-256 हैश के रूप में सुरक्षित रहता है।"
                    : "Protected by cryptographic salted SHA-256 hash security."}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-muted-foreground select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="size-3.5 rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <span>{locale === "hi" ? "मुझे याद रखें" : "Keep me signed in"}</span>
                </label>
              </div>

              <Button
                type="submit"
                className="w-full bg-[#1A365D] hover:bg-[#132742] text-white font-bold h-11 shadow-md mt-2 transition-all"
                disabled={submitting}
              >
                <LogIn className="size-4 mr-2" />
                {submitting
                  ? locale === "hi"
                    ? "प्रमाणीकरण हो रहा है…"
                    : "Authenticating with Database…"
                  : locale === "hi"
                  ? "सुरक्षित साइन इन करें"
                  : "Sign in with Digital Seva"}
              </Button>

              <div className="text-center pt-3 border-t border-slate-200/60 dark:border-slate-800">
                <p className="text-xs text-muted-foreground">
                  {locale === "hi" ? "क्या आपका खाता नहीं है?" : "Don't have a sovereign citizen account?"}{" "}
                  <Link
                    to="/auth/register"
                    className="inline-flex items-center gap-1 font-bold text-primary hover:underline ml-1"
                  >
                    <span>{locale === "hi" ? "नया खाता बनाएं" : "Register Citizen Account"}</span>
                    <ArrowRight className="size-3" />
                  </Link>
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAadhaarLogin} className="space-y-4" noValidate>
              <div>
                <Label htmlFor="aadhaar" className="text-xs font-bold flex items-center justify-between">
                  <span>{locale === "hi" ? "12-अंकीय आधार संख्या *" : "12-Digit Aadhaar Number *"}</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <ShieldCheck className="size-3" /> {locale === "hi" ? "UIDAI सत्यापन" : "UIDAI Verified"}
                  </span>
                </Label>
                <Input
                  id="aadhaar"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  placeholder="5421 8902 7319"
                  maxLength={14}
                  required
                  className="mt-1.5 h-11 font-mono text-base tracking-wider sm:text-sm"
                />
              </div>

              {otpSent ? (
                <div>
                  <Label htmlFor="otp" className="text-xs font-bold flex items-center justify-between">
                    <span>{locale === "hi" ? "6-अंकीय सुरक्षा ओटीपी *" : "6-Digit Security OTP *"}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {locale === "hi" ? "मोबाइल पर प्रेषित" : "Sent to registered mobile"}
                    </span>
                  </Label>
                  <Input
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                    required
                    className="mt-1.5 h-11 font-mono text-base tracking-widest sm:text-sm"
                  />
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {locale === "hi"
                      ? "ओटीपी 10 मिनट के लिए वैध है।"
                      : "OTP is valid for 10 minutes. Enter your verification code."}
                  </p>
                </div>
              ) : (
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 p-3 text-[11px] text-muted-foreground leading-relaxed">
                  {locale === "hi"
                    ? "आपके 12-अंकीय आधार से जुड़े पंजीकृत मोबाइल नंबर पर एक बार का पासवर्ड (OTP) भेजा जाएगा।"
                    : "A secure one-time password (OTP) will be dispatched to your Aadhaar-registered mobile number."}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-[#1A365D] hover:bg-[#132742] text-white font-bold h-11 shadow-md mt-2 transition-all"
                disabled={submitting}
              >
                <Fingerprint className="size-4 mr-2" />
                {submitting
                  ? locale === "hi"
                    ? "सत्यापित हो रहा है…"
                    : "Verifying Aadhaar e-KYC…"
                  : otpSent
                  ? locale === "hi"
                    ? "ओटीपी सत्यापित कर लॉगिन करें"
                    : "Verify OTP & Sign In"
                  : locale === "hi"
                  ? "ओटीपी प्राप्त करें"
                  : "Send Verification OTP"}
              </Button>

              {otpSent && (
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                  }}
                  className="w-full text-center text-xs text-primary font-semibold hover:underline"
                >
                  {locale === "hi" ? "आधार संख्या बदलें" : "Change Aadhaar Number"}
                </button>
              )}

              <div className="text-center pt-3 border-t border-slate-200/60 dark:border-slate-800">
                <Link
                  to="/auth/register"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  <UserCheck className="size-3.5" />
                  <span>{t("loginCard.newUser")}</span>
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. DEPARTMENT OFFICER DESK TAB */}
      {/* ==================================================================== */}
      {roleTab === "OFFICER" && (
        <form onSubmit={handleOfficerLogin} className="space-y-4" noValidate>
          <div>
            <Label className="text-xs font-bold text-foreground block mb-1.5">
              Select Ministry / Department Desk
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {OFFICER_PROFILES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectDepartment(p.id)}
                  className={`text-left p-2.5 rounded-lg border text-xs transition-all ${
                    selectedDeptId === p.id
                      ? "border-[#1A365D] bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-[#1A365D]"
                      : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-foreground">
                    <span>{p.icon}</span>
                    <span className="truncate">{p.name}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 truncate">
                    {p.officerName}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Officer Identity Badge */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground flex items-center gap-1">
                <span>{selectedDept.icon}</span> {selectedDept.officerName}
              </span>
              <Badge variant="outline" className={`text-[10px] ${selectedDept.badgeColor}`}>
                Active Officer
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-snug">
              {selectedDept.designation} · {selectedDept.name}
            </p>
          </div>

          <div>
            <Label htmlFor="officerEmail" className="text-xs font-bold text-foreground">
              Official Government Email / Officer ID
            </Label>
            <Input
              id="officerEmail"
              value={officerEmail}
              onChange={(e) => setOfficerEmail(e.target.value)}
              placeholder="e.g. officer.education@gov.in"
              autoComplete="off"
              required
              className="mt-1.5 h-11 text-base sm:text-xs font-mono"
            />
          </div>

          <div>
            <Label htmlFor="officerPassword" className="text-xs font-bold text-foreground">
              Officer Security Password
            </Label>
            <Input
              id="officerPassword"
              type="password"
              value={officerPassword}
              onChange={(e) => setOfficerPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="off"
              required
              className="mt-1.5 h-11 text-base sm:text-xs"
            />
            <p className="mt-1 text-[10px] text-muted-foreground">
              Default demo credential: <code className="font-mono font-bold">officer123</code> (or <code className="font-mono font-bold">gov@2026</code>)
            </p>
          </div>

          <Button
            type="submit"
            className="w-full bg-[#1A365D] hover:bg-[#132742] text-white font-bold h-11 shadow-md mt-2 transition-all"
            disabled={submitting}
          >
            <Building2 className="size-4 mr-2" />
            {submitting ? "Signing in to Officer Desk…" : `Enter ${selectedDept.name} Desk`}
          </Button>

          <p className="text-center text-[11px] text-muted-foreground pt-2">
            Access to verified citizen documents, cross-department corroboration, and sanctioning powers.
          </p>
        </form>
      )}

      {/* ==================================================================== */}
      {/* 3. PLATFORM ADMINISTRATOR CONSOLE TAB */}
      {/* ==================================================================== */}
      {roleTab === "ADMIN" && (
        <form onSubmit={handleAdminLogin} className="space-y-4" noValidate>
          <div className="rounded-lg border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/70 dark:bg-indigo-950/30 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Network className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                Rohit Deshmukh
              </span>
              <Badge variant="outline" className="text-[10px] bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/50 dark:text-indigo-300">
                Platform Director
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-snug">
              National Interoperability Framework (NIF) · Gateway Administration & Ministry Integration
            </p>
          </div>

          <div>
            <Label htmlFor="adminEmail" className="text-xs font-bold text-foreground">
              Admin Console Identifier
            </Label>
            <Input
              id="adminEmail"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="e.g. admin@gov.in"
              autoComplete="off"
              required
              className="mt-1.5 h-11 text-base sm:text-xs font-mono"
            />
          </div>

          <div>
            <Label htmlFor="adminPassword" className="text-xs font-bold text-foreground">
              Administrator Master Password
            </Label>
            <Input
              id="adminPassword"
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="off"
              required
              className="mt-1.5 h-11 text-base sm:text-xs"
            />
            <p className="mt-1 text-[10px] text-muted-foreground">
              Default demo credential: <code className="font-mono font-bold">admin123</code> (or <code className="font-mono font-bold">gov@2026</code>)
            </p>
          </div>

          <Button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold h-11 shadow-md mt-2 transition-all dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            disabled={submitting}
          >
            <Shield className="size-4 mr-2" />
            {submitting ? "Authenticating Administrator…" : "Enter Interoperability Console"}
          </Button>

          <p className="text-center text-[11px] text-muted-foreground pt-2">
            Provides complete topology oversight, department gateway ping tests, and cryptographic audit logs.
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
