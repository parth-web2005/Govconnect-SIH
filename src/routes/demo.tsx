import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/layouts/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Live 3-Minute Demo — Sarvjan Saathi" },
      {
        name: "description",
        content:
          "Watch end-to-end simulation of a student scholarship application moving across education, revenue, and treasury departments with consent and cryptographic verification.",
      },
    ],
  }),
  component: DemoPage,
});

const DEMO_STEPS = [
  {
    step: 1,
    title: "Citizen Submits Form via 1-Click Auto-Fill",
    dept: "Sarvjan Saathi Gateway",
    desc: "Naman Jangir applies for NSP Post-Matric Scholarship. Verified demographic and income facts from GovLocker populate automatically in 1 click.",
    duration: "Instant (0.4s)",
    status: "COMPLETED",
  },
  {
    step: 2,
    title: "Explicit Citizen Consent Requested & Granted",
    dept: "National Consent Gateway",
    desc: "Education Department requests verified income details from Revenue Department. Citizen grants revocable consent with digital signature.",
    duration: "1.2s",
    status: "COMPLETED",
  },
  {
    step: 3,
    title: "Cross-Department Interoperability & Normalisation",
    dept: "Interoperability Hub",
    desc: "API Gateway normalises Revenue Dept's legacy JSON into the National Common Data Model. Income below ₹2,50,000 threshold verified.",
    duration: "180ms",
    status: "COMPLETED",
  },
  {
    step: 4,
    title: "Officer Review & Competent Authority Sanction",
    dept: "Department of Higher Education",
    desc: "Officer Meera Iyer reviews pre-verified application. No redundant physical verification required. Instant approval granted.",
    duration: "Simulated Instant",
    status: "COMPLETED",
  },
  {
    step: 5,
    title: "Cryptographic Certificate & DBT Benefit Disbursed",
    dept: "Treasury & PFMS",
    desc: "Scholarship sanction order issued with SHA-256 digital hash, scannable QR code, and immutable audit trail entry.",
    duration: "Completed",
    status: "COMPLETED",
  },
];

function DemoPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [isRunning, setIsRunning] = useState(false);

  const startDemo = () => {
    setIsRunning(true);
    setActiveStep(1);
    toast.info("Live demonstration started. Watch the workflow orchestrate.");

    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= 5) {
          clearInterval(interval);
          setIsRunning(false);
          toast.success("Demonstration complete! All 5 stages verified.");
          return 5;
        }
        return prev + 1;
      });
    }, 2200);
  };

  const resetDemo = () => {
    setActiveStep(1);
    setIsRunning(false);
  };

  const progressPercent = (activeStep / 5) * 100;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-4" />
            <span>Interactive 3-Minute Judge & Evaluator Demo</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Live Cross-Department Workflow Simulation
          </h1>
          <p className="max-w-2xl mx-auto text-sm text-muted-foreground font-serif">
            “सर्वजन हिताय सर्वजन सुखाय” · Witness how Sarvjan Saathi orchestrates an end-to-end scholarship application across 3 isolated ministries without re-uploading documents.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              onClick={startDemo}
              disabled={isRunning}
              className="bg-primary text-white gap-2 font-semibold h-10 px-6 shadow-md"
            >
              <Play className="size-4 fill-current" />
              {isRunning ? "Simulating Workflow..." : "Start Live Simulation"}
            </Button>
            <Button variant="outline" onClick={resetDemo} className="gap-1.5 h-10 text-xs">
              <RotateCcw className="size-3.5" /> Reset
            </Button>
            <Button asChild variant="outline" className="gap-1.5 h-10 text-xs">
              <Link to="/verify">
                <ShieldCheck className="size-3.5 text-emerald-600" /> Verify Portal
              </Link>
            </Button>
          </div>
        </header>

        {/* Workflow Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-primary">Stage {activeStep} of 5: {DEMO_STEPS[activeStep - 1]?.title}</span>
            <span className="text-muted-foreground">{Math.round(progressPercent)}% Completed</span>
          </div>
          <Progress value={progressPercent} className="h-2.5 bg-muted" />
        </div>

        {/* Steps Grid */}
        <div className="space-y-3.5">
          {DEMO_STEPS.map((s) => {
            const isCurrent = s.step === activeStep;
            const isDone = s.step < activeStep || (activeStep === 5 && !isRunning);
            return (
              <Card
                key={s.step}
                className={`transition-all ${
                  isCurrent
                    ? "border-primary shadow-md bg-primary/5"
                    : isDone
                      ? "border-emerald-600/40 bg-emerald-50/20 dark:bg-emerald-950/10"
                      : "opacity-60"
                }`}
              >
                <CardContent className="p-4 flex items-start gap-4">
                  <div
                    className={`flex size-10 items-center justify-center rounded-xl text-sm font-bold shrink-0 ${
                      isDone
                        ? "bg-emerald-600 text-white"
                        : isCurrent
                          ? "bg-primary text-white animate-pulse"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="size-5" /> : s.step}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-foreground">
                        {s.step}. {s.title}
                      </h3>
                      <Badge variant={isDone ? "default" : isCurrent ? "secondary" : "outline"} className="text-[10px]">
                        {s.dept}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{s.desc}</p>
                    <p className="text-[10px] text-muted-foreground font-mono pt-1">
                      Execution latency: {s.duration}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Outcome Box */}
        {activeStep === 5 && (
          <Card className="border-emerald-600/50 bg-emerald-50/30 dark:bg-emerald-950/20 text-center p-6 space-y-3 shadow-md animate-in fade-in-50">
            <div className="flex size-12 items-center justify-center rounded-full bg-emerald-600 text-white mx-auto">
              <BadgeCheck className="size-7" />
            </div>
            <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
              Simulation Complete: Application Sanctioned & Digitally Signed
            </h3>
            <p className="text-xs text-muted-foreground max-w-lg mx-auto">
              The application passed from citizen submission through consent, cross-department API normalization, officer review, and digital certificate issuance in less than 3 minutes.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button asChild size="sm" className="bg-primary text-white text-xs">
                <Link to="/citizen/forms">Try 1-Click Form Filling</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="text-xs">
                <Link to="/verify">Verify Cryptographic Hash</Link>
              </Button>
            </div>
          </Card>
        )}
      </div>
    </PublicLayout>
  );
}
