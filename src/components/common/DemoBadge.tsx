import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/** Official Sovereign Platform Accreditation Badge */
export function DemoBadge({
  label = "GovConnect Sovereign Platform",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-800 dark:text-emerald-300 uppercase",
        className,
      )}
    >
      <ShieldCheck className="size-3 text-emerald-600 dark:text-emerald-400" aria-hidden />
      {label}
    </span>
  );
}
