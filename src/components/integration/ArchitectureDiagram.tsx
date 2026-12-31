import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

const HUB_MODULES = [
  "Identity & Authentication",
  "API Gateway",
  "Data Mapping & Transformation",
  "Consent Management",
  "Workflow Orchestration",
  "Integration Management",
  "Notification Service",
  "Audit & Compliance",
  "Monitoring",
];

const DEPARTMENTS = [
  "Revenue Department",
  "Education Department",
  "Health Department",
  "Social Welfare Department",
  "Transport Department",
];

function Arrow() {
  return (
    <div className="flex justify-center py-2" aria-hidden>
      <ArrowDown className="size-4 animate-bounce text-accent" />
    </div>
  );
}

export function ArchitectureDiagram({ compact = false }: { compact?: boolean }) {
  return (
    <div className="blueprint rounded-xl border bg-card/60 p-4 sm:p-6">
      <div className="mx-auto max-w-3xl">
        <Node label="Citizen / Government Officer" tone="citizen" />
        <Arrow />
        <Node label="Unified Government Portal" tone="portal" />
        <Arrow />
        <div className="rounded-lg border-2 border-primary/30 bg-primary/5 p-4">
          <p className="text-center text-sm font-semibold text-primary">GovConnect Interoperability Hub</p>
          <div className={cn("mt-3 grid gap-2", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3")}>
            {HUB_MODULES.map((m) => (
              <div
                key={m}
                className="rounded-md border bg-card px-2.5 py-2 text-center text-[11px] font-medium"
              >
                {m}
              </div>
            ))}
          </div>
        </div>
        <Arrow />
        <div className="grid gap-2 sm:grid-cols-5">
          {DEPARTMENTS.map((d) => (
            <div
              key={d}
              className="rounded-md border bg-card px-2 py-3 text-center text-[11px] font-medium"
            >
              {d}
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Existing department systems are not replaced — they stay in place and connect through
          standardised APIs.
        </p>
      </div>
    </div>
  );
}

function Node({ label, tone }: { label: string; tone: "citizen" | "portal" }) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3 text-center text-sm font-semibold",
        tone === "citizen" ? "bg-card" : "border-accent/40 bg-accent/10 text-accent",
      )}
    >
      {label}
    </div>
  );
}
