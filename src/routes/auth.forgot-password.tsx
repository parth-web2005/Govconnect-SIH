import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services";
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Lock,
} from "lucide-react";

export const Route = createFileRoute("/auth/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset Sovereign Password — Sarvjan Saathi" },
      {
        name: "description",
        content: "Reset and recover access to your Sarvjan Saathi sovereign account.",
      },
      { property: "og:title", content: "Reset Sovereign Password — Sarvjan Saathi" },
      { property: "og:description", content: "Recover access to your unified citizen account." },
    ],
  }),
  component: ForgotPassword,
});

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Step 1: Send OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanId = identifier.trim();
    if (!cleanId) {
      setError("Please enter your registered Email, Citizen ID, or Phone number.");
      return;
    }

    try {
      setLoading(true);
      await authService.forgotPassword(cleanId);
      toast.success("Verification OTP Sent", {
        description: `OTP has been dispatched. For testing/demo, use OTP 123456.`,
      });
      setOtp("123456"); // Pre-fill test OTP for easy testing
      setStep(2);
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message || "Failed to send reset OTP. Please check the identifier.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!otp.trim()) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    if (!newPassword || newPassword.length < 4) {
      setError("New password must be at least 4 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setLoading(true);
      await authService.resetPassword({
        identifier: identifier.trim(),
        otp: otp.trim(),
        newPassword,
      });

      setSuccess(true);
      toast.success("Password Reset Successfully!", {
        description: "Your new password is now active in the database. Please sign in.",
      });
    } catch (err: unknown) {
      const msg =
        (err as { message?: string })?.message ||
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to reset password. Please check your OTP and try again.";
      setError(msg);
      toast.error("Reset Failed", { description: msg });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AuthLayout
        title="Password Reset Complete"
        subtitle="Your sovereign account password has been successfully updated in MySQL."
      >
        <div className="space-y-5 py-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600">
            <CheckCircle2 className="size-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-foreground text-base">All Set!</h3>
            <p className="text-xs text-muted-foreground">
              Credentials for <span className="font-mono font-medium text-foreground">{identifier}</span> have been cryptographically upgraded.
            </p>
          </div>
          <Button
            className="w-full"
            onClick={() => navigate({ to: "/auth/login" })}
          >
            Sign in with New Password <ArrowRight className="ml-2 size-4" />
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={step === 1 ? "Reset Account Password" : "Create New Password"}
      subtitle={
        step === 1
          ? "Enter your registered Email, Citizen ID, or Mobile to receive verification OTP."
          : `Step 2 of 2: Enter OTP and configure your new secure password.`
      }
    >
      {error && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {step === 1 ? (
        <form className="space-y-4" onSubmit={handleRequestOtp}>
          <div>
            <Label htmlFor="identifier" className="text-xs font-medium">
              Registered Email / Citizen ID / Mobile
            </Label>
            <Input
              id="identifier"
              type="text"
              required
              placeholder="e.g. citizen@gov.in or CIT-10492"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="mt-1.5"
              autoFocus
            />
          </div>

          <div className="rounded-md border border-primary/20 bg-primary/5 p-2.5 text-[11px] text-muted-foreground flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary shrink-0" />
            <span>Verification code will be dispatched to your registered communication channels.</span>
          </div>

          <Button type="submit" className="w-full" disabled={loading || !identifier.trim()}>
            {loading ? "Generating OTP..." : "Continue to Verification"}
          </Button>

          <p className="text-center text-sm text-muted-foreground pt-2">
            <Link to="/auth/login" className="text-primary hover:underline font-medium inline-flex items-center gap-1">
              <ArrowLeft className="size-3.5" /> Back to sign in
            </Link>
          </p>
        </form>
      ) : (
        <form className="space-y-4" onSubmit={handleResetPassword}>
          <div className="rounded-md bg-muted/60 p-2.5 text-xs flex items-center justify-between">
            <span className="text-muted-foreground truncate">
              Account: <strong className="text-foreground font-mono">{identifier}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError(null);
              }}
              className="text-[11px] text-primary hover:underline font-medium ml-2 shrink-0"
            >
              Change
            </button>
          </div>

          {/* OTP */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="otp" className="text-xs font-medium">
                6-Digit Verification OTP
              </Label>
              <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                Demo OTP: 123456
              </span>
            </div>
            <Input
              id="otp"
              type="text"
              maxLength={6}
              required
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="font-mono tracking-widest text-center text-base"
              autoFocus
            />
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <Label htmlFor="newPassword" className="text-xs font-medium">
              New Password <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNew ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                className="pr-10 text-sm"
                required
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                tabIndex={-1}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showNew ? "Hide password" : "Show password"}
              >
                {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-xs font-medium">
              Confirm New Password <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="Re-type new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                className="pr-10 text-sm"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                tabIndex={-1}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {confirmPassword && newPassword === confirmPassword && (
              <p className="flex items-center gap-1 text-[11px] text-emerald-600">
                <CheckCircle2 className="size-3" /> Passwords match
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !otp || !newPassword || newPassword !== confirmPassword}
          >
            {loading ? "Updating Credentials..." : (
              <>
                <Lock className="mr-1.5 size-3.5" /> Save & Reset Password
              </>
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <ArrowLeft className="size-3" /> Back to identity step
            </button>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
