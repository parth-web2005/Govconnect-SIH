import { useState, useEffect } from "react";
import { Bell, Check, GraduationCap, Megaphone, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

export function NotificationPermissionModal() {
  const { isAuthenticated, session } = useAuth();
  const [open, setOpen] = useState(false);
  const [scholarships, setScholarships] = useState(true);
  const [notices, setNotices] = useState(true);
  const [jobs, setJobs] = useState(true);
  const [verification, setVerification] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    const dismissed = window.localStorage.getItem("sarvjan_notif_prompt_dismissed");
    if (!dismissed) {
      // Prompt after 1.5 seconds on first login
      const timer = setTimeout(() => {
        setOpen(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated]);

  const handleSave = () => {
    window.localStorage.setItem("sarvjan_notif_prompt_dismissed", "true");
    window.localStorage.setItem(
      "sarvjan_notif_prefs",
      JSON.stringify({ scholarships, notices, jobs, verification })
    );
    setOpen(false);
    toast.success("Scholarship and Government Notice alerts enabled!");
  };

  const handleDismiss = () => {
    window.localStorage.setItem("sarvjan_notif_prompt_dismissed", "true");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-700 text-white shadow-xs">
              <Bell className="size-5 animate-bounce" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-foreground">
                Enable Scholarship & Government Notice Alerts
              </DialogTitle>
              <p className="text-xs text-muted-foreground font-serif">
                “सर्वजन हिताय सर्वजन सुखाय” · Never miss critical deadlines & aids
              </p>
            </div>
          </div>
          <DialogDescription className="text-xs pt-2">
            Receive real-time notifications on Sarvjan Saathi for newly opened scholarships, scheme benefits, and official advisories.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-3 text-xs">
          <div className="flex items-start space-x-3 rounded-lg border bg-muted/40 p-3">
            <Checkbox
              id="pref-schol"
              checked={scholarships}
              onCheckedChange={(c) => setScholarships(Boolean(c))}
            />
            <div className="grid gap-0.5 leading-none">
              <Label htmlFor="pref-schol" className="font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                <GraduationCap className="size-3.5 text-primary" /> Scholarship & Education Aid Alerts
              </Label>
              <p className="text-muted-foreground text-[11px]">
                NSP Post/Pre-Matric, State Fellowships, and Girl Child scholarships.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 rounded-lg border bg-muted/40 p-3">
            <Checkbox
              id="pref-notices"
              checked={notices}
              onCheckedChange={(c) => setNotices(Boolean(c))}
            />
            <div className="grid gap-0.5 leading-none">
              <Label htmlFor="pref-notices" className="font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                <Megaphone className="size-3.5 text-amber-600" /> Important Government Circulars & Deadlines
              </Label>
              <p className="text-muted-foreground text-[11px]">
                Ration Card e-KYC, Aadhaar linking, and Gazette notifications.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 rounded-lg border bg-muted/40 p-3">
            <Checkbox
              id="pref-jobs"
              checked={jobs}
              onCheckedChange={(c) => setJobs(Boolean(c))}
            />
            <div className="grid gap-0.5 leading-none">
              <Label htmlFor="pref-jobs" className="font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                <Sparkles className="size-3.5 text-emerald-600" /> Rozgar Mela & Skill Training (PMKVY)
              </Label>
              <p className="text-muted-foreground text-[11px]">
                National Career Service job vacancies, apprenticeship slots, and youth skills.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 rounded-lg border bg-muted/40 p-3">
            <Checkbox
              id="pref-verify"
              checked={verification}
              onCheckedChange={(c) => setVerification(Boolean(c))}
            />
            <div className="grid gap-0.5 leading-none">
              <Label htmlFor="pref-verify" className="font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                <ShieldCheck className="size-3.5 text-teal-600" /> Document Issuance & Verification Status
              </Label>
              <p className="text-muted-foreground text-[11px]">
                Instant notification when your certificates and GovLocker IDs are verified.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="ghost" size="sm" onClick={handleDismiss} className="text-xs">
            Maybe Later
          </Button>
          <Button type="button" size="sm" onClick={handleSave} className="bg-primary text-white text-xs gap-1.5">
            <Check className="size-3.5" /> Enable & Save Preferences
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
