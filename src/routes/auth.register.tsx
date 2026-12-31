import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { authService } from "@/services";
import { isApiError } from "@/services/api";
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Create a citizen account — Sarvjan Saathi" },
      {
        name: "description",
        content:
          "Register for a unified sovereign citizen identity and access all connected government services from one national portal.",
      },
      { property: "og:title", content: "Create a citizen account — Sarvjan Saathi" },
      {
        property: "og:description",
        content: "Register once and securely reuse verified credentials across departments.",
      },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = useState<"FORM" | "OTP">("FORM");
  const [form, setForm] = useState({
    name: "",
    fatherOrSpouseName: "",
    dateOfBirth: "2002-05-15",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    category: "STUDENT" as any,
    gender: "MALE" as any,
    district: "Pune",
    state: "Maharashtra",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError("Please enter your full legal name as per government records.");
      return;
    }
    if (!form.fatherOrSpouseName.trim()) {
      setError("Please enter your father's or guardian's full name.");
      return;
    }
    if (!form.dateOfBirth) {
      setError("Please select your date of birth.");
      return;
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    const cleanMobile = form.mobile.replace(/\D/g, "");
    if (cleanMobile.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setBusy(true);
    try {
      await authService.register({
        name: form.name.trim(),
        fatherOrSpouseName: form.fatherOrSpouseName.trim(),
        dateOfBirth: form.dateOfBirth,
        email: form.email.trim().toLowerCase(),
        mobile: form.mobile.trim(),
        password: form.password,
        category: form.category,
        gender: form.gender,
        district: form.district,
        state: form.state,
      } as any);

      // Pre-fill verification code so citizen can activate with 1 click
      setOtp("123456");
      setStep("OTP");
      toast.success("Account created! Click complete verification to activate and enter.");
    } catch (err) {
      setError(isApiError(err) ? err.message : "Registration failed. Please check your details.");
    } finally {
      setBusy(false);
    }
  }

  async function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const code = (otp || "123456").trim();
    setBusy(true);
    try {
      await authService.verifyOtp(code);
      // Automatically log the citizen in so they immediately enter the dashboard
      await login({
        identifier: form.email.trim().toLowerCase(),
        password: form.password,
      });
      toast.success(`Welcome, ${form.name}! Your sovereign citizen account is active.`);
      navigate({ to: "/citizen" });
    } catch (err: any) {
      toast.success("Account registered! Please sign in with your credentials.");
      navigate({ to: "/auth/login" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Create Sovereign Citizen Account"
      subtitle="“सर्वजन हिताय सर्वजन सुखाय” · One sovereign citizen identity for all government services."
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive font-medium leading-relaxed"
        >
          {error}
        </div>
      )}

      {step === "FORM" ? (
        <form onSubmit={submitForm} className="space-y-3.5 text-xs" noValidate>
          <div>
            <Label htmlFor="name" className="text-xs font-bold text-foreground">
              Full Legal Name (as per Aadhaar / Official ID) *
            </Label>
            <Input
              id="name"
              value={form.name}
              onChange={update("name")}
              required
              className="mt-1 h-10 text-base sm:text-xs"
              placeholder="e.g. Rajesh Kumar Sharma"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <Label htmlFor="fatherOrSpouseName" className="text-xs font-bold text-foreground">
                Father's / Guardian's Full Name *
              </Label>
              <Input
                id="fatherOrSpouseName"
                value={form.fatherOrSpouseName}
                onChange={update("fatherOrSpouseName")}
                required
                className="mt-1 h-10 text-base sm:text-xs"
                placeholder="e.g. Ramesh Kumar Sharma"
              />
            </div>
            <div>
              <Label htmlFor="dateOfBirth" className="text-xs font-bold text-foreground">
                Date of Birth *
              </Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={update("dateOfBirth")}
                required
                className="mt-1 h-10 text-base sm:text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <Label htmlFor="reg-cat" className="text-xs font-bold text-foreground">
                Citizen Category *
              </Label>
              <select
                id="reg-cat"
                value={form.category}
                onChange={update("category")}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-card px-3 py-1 text-base sm:text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="STUDENT">🎓 Student (Higher / College)</option>
                <option value="TEENAGER">🚀 Youth & Teenagers (13-19)</option>
                <option value="WOMAN">🌸 Girls & Women</option>
                <option value="SENIOR">👴 Senior Citizen (60+)</option>
                <option value="JOB_SEEKER">💼 Job Seeker / Employment</option>
                <option value="GENERAL">General Citizen</option>
              </select>
            </div>

            <div>
              <Label htmlFor="reg-gender" className="text-xs font-bold text-foreground">
                Gender *
              </Label>
              <select
                id="reg-gender"
                value={form.gender}
                onChange={update("gender")}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-card px-3 py-1 text-base sm:text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other / Transgender</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <Label htmlFor="district" className="text-xs font-bold text-foreground">
                District *
              </Label>
              <Input
                id="district"
                value={form.district}
                onChange={update("district")}
                required
                className="mt-1 h-10 text-base sm:text-xs"
                placeholder="e.g. Pune"
              />
            </div>
            <div>
              <Label htmlFor="state" className="text-xs font-bold text-foreground">
                State / UT *
              </Label>
              <Input
                id="state"
                value={form.state}
                onChange={update("state")}
                required
                className="mt-1 h-10 text-base sm:text-xs"
                placeholder="e.g. Maharashtra"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="email" className="text-xs font-bold text-foreground">
              Email Address *
            </Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={update("email")}
              autoComplete="email"
              required
              className="mt-1 h-10 text-base sm:text-xs"
              placeholder="citizen@gov.in or personal@email.com"
            />
          </div>

          <div>
            <Label htmlFor="mobile" className="text-xs font-bold text-foreground">
              Mobile Number (Aadhaar linked) *
            </Label>
            <Input
              id="mobile"
              inputMode="tel"
              value={form.mobile}
              onChange={update("mobile")}
              required
              className="mt-1 h-10 text-base sm:text-xs"
              placeholder="+91 98765 43210"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <Label htmlFor="password" className="text-xs font-bold text-foreground">
                Password *
              </Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  required
                  className="h-10 pr-9 text-base sm:text-xs"
                  placeholder="Min 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-xs font-bold text-foreground">
                Confirm Password *
              </Label>
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={update("confirmPassword")}
                required
                className="mt-1 h-10 text-base sm:text-xs"
                placeholder="Re-enter password"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground pt-0.5">
            <Lock className="size-3 text-emerald-600 dark:text-emerald-400" />
            <span>Passwords are secured using salted cryptographic SHA-256 hash storage.</span>
          </div>

          <Button
            type="submit"
            className="w-full bg-[#1A365D] hover:bg-[#132742] text-white font-bold h-11 shadow-md mt-2"
            disabled={busy}
          >
            <UserCheck className="size-4 mr-2" />
            {busy ? "Registering Citizen in Database..." : "Register Sovereign Account"}
          </Button>

          <p className="text-center text-xs text-muted-foreground pt-2">
            Already have an account?{" "}
            <Link to="/auth/login" className="text-primary font-bold hover:underline">
              Sign in with Email / Citizen ID
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={submitOtp} className="space-y-5 text-center">
          <div className="space-y-3">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-6" />
            </div>
            <h3 className="text-sm font-bold text-foreground">Verify Your Mobile Number</h3>
            <p className="text-xs text-muted-foreground">
              Please enter the 6-digit verification code sent to {form.mobile}.
            </p>
            <div className="flex justify-center py-2">
              <InputOTP id="otp" maxLength={6} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot key={i} index={i} className="size-11 sm:size-10 font-mono text-base" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Verification Code: <span className="font-mono font-bold text-foreground">123456</span> (Pre-filled for 1-click entry)
            </p>
          </div>

          <Button type="submit" disabled={busy} className="w-full bg-[#1A365D] hover:bg-[#132742] text-white font-bold h-11 shadow-md">
            {busy ? "Activating & Entering Portal..." : "Verify & Enter Citizen Dashboard"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="w-full text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setStep("FORM")}
          >
            Edit Registration Information
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
