import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Info,
  RefreshCcw,
  ShieldAlert,
  TrendingDown,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { integrationService, auditService } from "@/services";
import { db, pushActivity } from "@/mock/store";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { IntegrationStatus } from "@/types";

export const Route = createFileRoute("/admin/resilience")({
  head: () => ({
    meta: [
      { title: "Failure & Resilience — Admin Console | GovConnect" },
      { name: "description", content: "SRE console — circuit breakers, incident timeline, SLA compliance, and failure analysis." },
    ],
  }),
  component: FailureResiliencePage,
});

type BreakerState = "CLOSED" | "HALF_OPEN" | "OPEN";
function getBreakerState(status: IntegrationStatus): BreakerState {
  if (status === "CONNECTED") return "CLOSED";
  if (status === "OFFLINE") return "OPEN";
  return "HALF_OPEN";
}

const BREAKER_META: Record<BreakerState, { label: string; desc: string; color: string; icon: typeof CheckCircle2 }> = {
  CLOSED: { label: "CLOSED", desc: "Requests flowing normally", color: "text-emerald-700 bg-emerald-50 border-emerald-300", icon: CheckCircle2 },
  HALF_OPEN: { label: "HALF-OPEN", desc: "Probe requests being sent", color: "text-amber-700 bg-amber-50 border-amber-300", icon: Activity },
  OPEN: { label: "OPEN", desc: "Circuit tripped — queue active", color: "text-red-700 bg-red-50 border-red-300", icon: WifiOff },
};

const HEALTH_TILE_COLORS: Record<IntegrationStatus, { bg: string; border: string; text: string; dot: string }> = {
  CONNECTED: { bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-800", dot: "bg-emerald-500" },
  DEGRADED: { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800", dot: "bg-amber-500 animate-pulse" },
  OFFLINE: { bg: "bg-red-50", border: "border-red-300", text: "text-red-800", dot: "bg-red-500 animate-pulse" },
  MAINTENANCE: { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-800", dot: "bg-blue-500" },
};

function getIncidentSeverity(httpStatus?: number): { label: string; color: string; icon: typeof AlertCircle } {
  if (!httpStatus || httpStatus >= 500) return { label: "CRITICAL", color: "text-red-700 bg-red-50 border-red-200", icon: AlertCircle };
  if (httpStatus >= 400) return { label: "HIGH", color: "text-amber-700 bg-amber-50 border-amber-200", icon: AlertTriangle };
  return { label: "LOW", color: "text-blue-700 bg-blue-50 border-blue-200", icon: Info };
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function FailureResiliencePage() {
  const version = useStoreVersion();
  const integrationsApi = useApi(() => integrationService.list(), [version]);
  const auditsApi = useApi(() => auditService.list(), [version]);

  const [resolvedIncidents, setResolvedIncidents] = useState<Set<string>>(new Set());
  const [activeSection, setActiveSection] = useState<"health" | "incidents" | "breakers" | "sla" | "retry">("health");

  const integrations = integrationsApi.data ?? db.integrations;
  const auditLogs = auditsApi.data ?? db.auditLogs;
  const transactions = db.transactions;

  const hasAlerts = integrations.some((i) => i.status === "OFFLINE" || i.status === "DEGRADED");
  const alertDepts = integrations.filter((i) => i.status === "OFFLINE" || i.status === "DEGRADED");

  const failedTransactions = useMemo(
    () => transactions.filter((t) => t.status === "FAILED" || t.status === "QUEUED"),
    [transactions],
  );
  const retryQueue = useMemo(
    () => transactions.filter((t) => t.retryCount > 0),
    [transactions],
  );
  const failedAudits = useMemo(
    () => auditLogs.filter((l) => l.status === "FAILED" || l.status === "DENIED"),
    [auditLogs],
  );

  // Failure pattern: count by destination
  const failurePattern = useMemo(() => {
    const counts: Record<string, number> = {};
    failedTransactions.forEach((t) => { counts[t.destination] = (counts[t.destination] ?? 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [failedTransactions]);
  const maxFailures = Math.max(...failurePattern.map(([, c]) => c), 1);

  const handleForceReconnect = async (deptId: string, name: string) => {
    try {
      await integrationService.setStatus(deptId, "CONNECTED");
      pushActivity(`Force reconnect: ${name}`, "SUCCESS");
      toast.success(`${name} reconnected successfully.`);
      integrationsApi.reload();
    } catch { toast.error("Failed to reconnect."); }
  };

  const handleMaintenance = async (deptId: string, name: string) => {
    try {
      await integrationService.setStatus(deptId, "MAINTENANCE");
      pushActivity(`Maintenance mode: ${name}`, "WARN");
      toast.info(`${name} set to maintenance mode.`);
      integrationsApi.reload();
    } catch { toast.error("Failed to update status."); }
  };

  const handleTripBreaker = async (deptId: string, name: string) => {
    try {
      await integrationService.setStatus(deptId, "OFFLINE");
      pushActivity(`Circuit breaker tripped: ${name}`, "ERROR");
      toast.warning(`Circuit breaker OPEN for ${name}.`);
      integrationsApi.reload();
    } catch { toast.error("Failed."); }
  };

  const handleResetBreaker = async (deptId: string, name: string) => {
    try {
      await integrationService.setStatus(deptId, "CONNECTED");
      pushActivity(`Circuit breaker reset: ${name}`, "SUCCESS");
      toast.success(`Circuit breaker CLOSED for ${name}.`);
      integrationsApi.reload();
    } catch { toast.error("Failed."); }
  };

  const markResolved = (id: string) => {
    setResolvedIncidents((prev) => new Set([...prev, id]));
    toast.success("Incident marked as resolved.");
  };

  const navSections = [
    { id: "health", label: "System Health Map", icon: Wifi },
    { id: "incidents", label: "Incident Timeline", icon: AlertCircle },
    { id: "breakers", label: "Circuit Breakers", icon: Zap },
    { id: "sla", label: "SLA Compliance", icon: TrendingDown },
    { id: "retry", label: "Retry Queue", icon: RefreshCcw },
  ] as const;

  return (
    <AppShell role="ADMIN" title="Failure & Resilience" breadcrumb={["Admin", "Failure & Resilience"]}>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="SRE Operations Console"
          title="Failure Detection & Resilience Center"
          description="Monitor circuit breakers, SLA compliance, incident timelines, and retry queues across all connected department APIs."
          actions={
            <Button variant="outline" size="sm" onClick={() => { integrationsApi.reload(); auditsApi.reload(); }} className="gap-1.5 text-xs">
              <RefreshCcw className="size-3.5" /> Refresh
            </Button>
          }
        />

        {/* Alert Banner */}
        {hasAlerts && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3">
            <AlertCircle className="size-5 text-red-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-red-800">⚠ Active Incidents Detected</p>
              <p className="text-xs text-red-700 mt-0.5">
                {alertDepts.map((d) => d.departmentName).join(", ")} — requires immediate attention
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              {alertDepts.map((d) => (
                <Button
                  key={d.departmentId}
                  size="sm"
                  onClick={() => handleForceReconnect(d.departmentId, d.departmentName)}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs h-8 gap-1"
                >
                  <Wifi className="size-3" /> Reconnect {d.departmentName.split(" ")[0]}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Section Nav */}
        <div className="flex flex-wrap gap-2">
          {navSections.map((s) => (
            <Button
              key={s.id}
              size="sm"
              variant={activeSection === s.id ? "default" : "outline"}
              onClick={() => setActiveSection(s.id)}
              className="h-8 text-xs gap-1.5"
            >
              <s.icon className="size-3.5" /> {s.label}
            </Button>
          ))}
        </div>

        {/* ── SYSTEM HEALTH MAP ── */}
        {activeSection === "health" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {integrations.map((intg) => {
              const tc = HEALTH_TILE_COLORS[intg.status] ?? HEALTH_TILE_COLORS.OFFLINE;
              const errorRate = intg.requests24h > 0
                ? ((intg.errors24h / intg.requests24h) * 100).toFixed(1)
                : "0.0";
              return (
                <Card key={intg.integrationId} className={cn("border-2 transition-all", tc.border, tc.bg)}>
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={cn("size-2.5 rounded-full shrink-0", tc.dot)} />
                        <CardTitle className={cn("text-sm font-bold truncate", tc.text)}>
                          {intg.departmentName}
                        </CardTitle>
                      </div>
                      <StatusBadge status={intg.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pb-4">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className={cn("font-mono text-2xl font-bold", tc.text)}>{intg.uptimePercent}%</p>
                        <p className="text-[10px] text-muted-foreground">Uptime</p>
                      </div>
                      <div>
                        <p className={cn("font-mono text-xl font-bold", parseFloat(errorRate) > 5 ? "text-red-600" : tc.text)}>
                          {errorRate}%
                        </p>
                        <p className="text-[10px] text-muted-foreground">Error Rate</p>
                      </div>
                      <div>
                        <p className={cn("font-mono text-xl font-bold", intg.avgLatencyMs > 400 ? "text-red-600" : tc.text)}>
                          {intg.avgLatencyMs}ms
                        </p>
                        <p className="text-[10px] text-muted-foreground">Latency</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Last sync: {formatDate(intg.lastSuccessfulRequestAt)}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleForceReconnect(intg.departmentId, intg.departmentName)}
                        className="flex-1 text-xs h-7 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Wifi className="size-3" /> Reconnect
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMaintenance(intg.departmentId, intg.departmentName)}
                        className="flex-1 text-xs h-7 gap-1"
                      >
                        <Clock className="size-3" /> Maintenance
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* ── INCIDENT TIMELINE ── */}
        {activeSection === "incidents" && (
          <Card>
            <CardHeader className="pb-3 pt-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertCircle className="size-4 text-red-500" /> Incident Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative ml-3 border-l border-border space-y-5 pb-2">
                {/* From failed transactions */}
                {failedTransactions.map((trx) => {
                  const severity = getIncidentSeverity(trx.httpStatus);
                  const isResolved = resolvedIncidents.has(trx.transactionId);
                  return (
                    <li key={trx.transactionId} className="ml-6">
                      <span className={cn(
                        "absolute -left-3 flex size-6 items-center justify-center rounded-full ring-4 ring-background",
                        isResolved ? "bg-muted" : "bg-red-100",
                      )}>
                        <severity.icon className={cn("size-3.5", isResolved ? "text-muted-foreground" : "text-red-600")} />
                      </span>
                      <div className={cn("rounded-lg border p-3 text-xs", isResolved ? "opacity-50" : "")}>
                        <div className="flex flex-wrap items-center gap-2 justify-between">
                          <div className="flex items-center gap-2">
                            <span className={cn("rounded border px-1.5 py-0.5 text-[9px] font-bold", severity.color)}>
                              {severity.label}
                            </span>
                            <Badge variant="outline" className="text-[9px]">HTTP {trx.httpStatus}</Badge>
                            {isResolved ? (
                              <span className="text-[9px] text-emerald-600 font-semibold">✓ Resolved</span>
                            ) : (
                              <span className="text-[9px] text-red-600 font-semibold animate-pulse">● Active</span>
                            )}
                          </div>
                          <span className="text-[10px] text-muted-foreground">{timeAgo(trx.timestamp)}</span>
                        </div>
                        <p className="font-semibold text-foreground mt-1">
                          {trx.source} → {trx.destination}
                        </p>
                        <p className="font-mono text-[10px] text-muted-foreground">{trx.endpoint}</p>
                        {trx.failureReason && (
                          <p className="mt-1 rounded bg-red-50 border border-red-100 px-2 py-1 text-red-700 italic">
                            {trx.failureReason}
                          </p>
                        )}
                        {!isResolved && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markResolved(trx.transactionId)}
                            className="mt-2 h-6 px-2 text-[10px] gap-1"
                          >
                            <CheckCircle2 className="size-2.5" /> Mark Resolved
                          </Button>
                        )}
                      </div>
                    </li>
                  );
                })}

                {/* From failed audits */}
                {failedAudits.map((log) => {
                  const isResolved = resolvedIncidents.has(log.auditId);
                  return (
                    <li key={log.auditId} className="ml-6">
                      <span className={cn(
                        "absolute -left-3 flex size-6 items-center justify-center rounded-full ring-4 ring-background",
                        isResolved ? "bg-muted" : "bg-amber-100",
                      )}>
                        <ShieldAlert className={cn("size-3.5", isResolved ? "text-muted-foreground" : "text-amber-600")} />
                      </span>
                      <div className={cn("rounded-lg border p-3 text-xs", isResolved ? "opacity-50" : "")}>
                        <div className="flex items-center gap-2 justify-between">
                          <div className="flex items-center gap-2">
                            <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">
                              {log.status}
                            </span>
                            {isResolved
                              ? <span className="text-[9px] text-emerald-600 font-semibold">✓ Resolved</span>
                              : <span className="text-[9px] text-amber-600 font-semibold">● Active</span>
                            }
                          </div>
                          <span className="text-[10px] text-muted-foreground">{timeAgo(log.timestamp)}</span>
                        </div>
                        <p className="font-semibold text-foreground mt-1">{log.action}</p>
                        <p className="text-muted-foreground text-[10px]">Actor: {log.actor} · {log.departmentId}</p>
                        {!isResolved && (
                          <Button size="sm" variant="outline" onClick={() => markResolved(log.auditId)} className="mt-2 h-6 px-2 text-[10px] gap-1">
                            <CheckCircle2 className="size-2.5" /> Mark Resolved
                          </Button>
                        )}
                      </div>
                    </li>
                  );
                })}

                {failedTransactions.length === 0 && failedAudits.length === 0 && (
                  <li className="ml-6 text-xs text-muted-foreground py-4">No incidents recorded.</li>
                )}
              </ol>
            </CardContent>
          </Card>
        )}

        {/* ── CIRCUIT BREAKERS ── */}
        {activeSection === "breakers" && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {integrations.map((intg) => {
                const state = getBreakerState(intg.status);
                const meta = BREAKER_META[state];
                const errorPct = intg.requests24h > 0
                  ? Math.min(100, Math.round((intg.errors24h / intg.requests24h) * 100))
                  : 0;
                return (
                  <Card key={intg.integrationId} className={cn("border-2 transition-all", meta.color.includes("emerald") ? "border-emerald-300" : meta.color.includes("amber") ? "border-amber-300" : "border-red-300")}>
                    <CardHeader className="pb-2 pt-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xs font-bold truncate">{intg.departmentName}</CardTitle>
                          <p className="text-[10px] text-muted-foreground font-mono">{intg.departmentId}</p>
                        </div>
                        <span className={cn("rounded border px-2 py-0.5 text-[10px] font-bold", meta.color)}>
                          {meta.label}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pb-4">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <meta.icon className="size-3.5" />
                        <span>{meta.desc}</span>
                      </div>
                      {/* Error threshold gauge */}
                      <div>
                        <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                          <span>Error threshold</span>
                          <span className={cn("font-bold", errorPct > 10 ? "text-red-600" : "text-muted-foreground")}>{errorPct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={cn("h-full rounded-full", errorPct > 10 ? "bg-red-500" : errorPct > 5 ? "bg-amber-500" : "bg-emerald-500")}
                            style={{ width: `${errorPct}%` }}
                          />
                        </div>
                        <p className="text-[9px] text-muted-foreground mt-0.5">Trip threshold: 10%</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleTripBreaker(intg.departmentId, intg.departmentName)}
                          className="flex-1 h-7 text-[10px] gap-1"
                        >
                          <WifiOff className="size-3" /> Trip
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleResetBreaker(intg.departmentId, intg.departmentName)}
                          className="flex-1 h-7 text-[10px] gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <Wifi className="size-3" /> Reset
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Failure Pattern Analysis */}
            <Card>
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingDown className="size-4 text-red-500" /> Failure Pattern Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {failurePattern.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No failures recorded.</p>
                ) : (
                  failurePattern.map(([dest, count]) => (
                    <div key={dest} className="flex items-center gap-3">
                      <span className="w-32 shrink-0 truncate text-xs font-medium text-muted-foreground">{dest}</span>
                      <div className="flex-1 h-5 bg-muted rounded overflow-hidden relative">
                        <div
                          className="h-full rounded bg-red-400 transition-all"
                          style={{ width: `${(count / maxFailures) * 100}%` }}
                        />
                        <span className="absolute inset-0 flex items-center px-2 text-[10px] font-mono font-bold text-red-900">
                          {count} failure{count > 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── SLA COMPLIANCE ── */}
        {activeSection === "sla" && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {integrations.map((intg) => {
                const target = 99.9;
                const actual = intg.uptimePercent;
                const downtimeMins = Math.round(((100 - actual) / 100) * 30 * 24 * 60);
                const slaStatus: "MET" | "AT_RISK" | "BREACHED" =
                  actual >= 99.9 ? "MET" : actual >= 99.0 ? "AT_RISK" : "BREACHED";
                const statusMeta = {
                  MET: { color: "text-emerald-700 bg-emerald-50 border-emerald-200", bar: "bg-emerald-500" },
                  AT_RISK: { color: "text-amber-700 bg-amber-50 border-amber-200", bar: "bg-amber-500" },
                  BREACHED: { color: "text-red-700 bg-red-50 border-red-200", bar: "bg-red-500" },
                }[slaStatus];
                return (
                  <Card key={intg.integrationId}>
                    <CardHeader className="pb-2 pt-4">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-xs font-bold truncate">{intg.departmentName}</CardTitle>
                        <span className={cn("rounded border px-2 py-0.5 text-[10px] font-bold", statusMeta.color)}>
                          SLA {slaStatus}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pb-4">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Target: {target}%</span>
                        <span className="font-bold text-foreground">Actual: {actual}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn("h-full rounded-full", statusMeta.bar)}
                          style={{ width: `${Math.min(100, (actual / target) * 100)}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-center">
                        <div className="rounded bg-muted/50 px-2 py-1.5">
                          <p className="font-mono font-bold text-foreground">{downtimeMins} min</p>
                          <p className="text-[10px] text-muted-foreground">Downtime / 30d</p>
                        </div>
                        <div className="rounded bg-muted/50 px-2 py-1.5">
                          <p className={cn("font-mono font-bold", actual < target ? "text-red-600" : "text-emerald-600")}>
                            {(actual - target).toFixed(2)}%
                          </p>
                          <p className="text-[10px] text-muted-foreground">vs Target</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* ── RETRY QUEUE ── */}
        {activeSection === "retry" && (
          <Card className="overflow-hidden">
            <CardHeader className="pb-3 pt-4 flex flex-row items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <RefreshCcw className="size-4 text-amber-500" /> Retry Queue
                {retryQueue.length > 0 && (
                  <Badge className="bg-amber-100 text-amber-700 border-amber-200 border ml-1 text-[10px]">
                    {retryQueue.length} queued
                  </Badge>
                )}
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toast.success("Queue flushed — all retried.")}
                className="h-7 text-xs gap-1"
              >
                <Zap className="size-3" /> Flush All
              </Button>
            </CardHeader>
            {retryQueue.length === 0 ? (
              <CardContent>
                <div className="flex flex-col items-center py-8 text-center">
                  <CheckCircle2 className="size-8 text-emerald-400 mb-2" />
                  <p className="text-sm font-medium text-muted-foreground">Retry queue is empty</p>
                </div>
              </CardContent>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="text-xs font-semibold">Request ID</TableHead>
                      <TableHead className="text-xs font-semibold">Destination</TableHead>
                      <TableHead className="text-xs font-semibold">Endpoint</TableHead>
                      <TableHead className="text-xs font-semibold">Retries</TableHead>
                      <TableHead className="text-xs font-semibold hidden md:table-cell">Failure Reason</TableHead>
                      <TableHead className="text-xs font-semibold text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {retryQueue.map((trx) => (
                      <TableRow key={trx.transactionId} className="text-xs bg-amber-50/40">
                        <TableCell className="font-mono text-[11px] font-bold">{trx.requestId}</TableCell>
                        <TableCell className="font-medium">{trx.destination}</TableCell>
                        <TableCell className="font-mono text-[10px] text-muted-foreground max-w-[160px] truncate">{trx.endpoint}</TableCell>
                        <TableCell>
                          <span className="rounded-full bg-amber-100 border border-amber-200 text-amber-700 px-2 py-0.5 text-[10px] font-bold">
                            ×{trx.retryCount}
                          </span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground italic text-[10px] max-w-[200px] truncate">
                          {trx.failureReason ?? "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            onClick={() => toast.success(`Retrying ${trx.requestId}…`)}
                            className="h-7 px-2.5 text-[10px] gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                          >
                            <RefreshCcw className="size-2.5" /> Retry
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        )}

        {/* Alert Rules */}
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-slate-700">
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Bell className="size-4 text-amber-400" />
              <span className="text-white">Alert Rules (Active)</span>
              <Badge className="ml-auto bg-emerald-600 text-white text-[9px]">4 ACTIVE</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            {[
              { rule: "API DOWN > 5 min", action: "PagerDuty SMS + Email to NOC", severity: "CRITICAL", icon: AlertCircle, color: "text-red-400" },
              { rule: "Error rate > 10%", action: "Slack #alerts channel notification", severity: "HIGH", icon: AlertTriangle, color: "text-amber-400" },
              { rule: "Latency > 600ms (avg)", action: "Create JIRA ticket automatically", severity: "MEDIUM", icon: Clock, color: "text-yellow-400" },
              { rule: "Uptime drops < 99%", action: "Trigger SLA breach report to NIC", severity: "HIGH", icon: TrendingDown, color: "text-orange-400" },
            ].map((alert) => (
              <div key={alert.rule} className="flex items-start gap-3 rounded-lg bg-white/5 border border-white/10 px-3 py-2.5">
                <alert.icon className={cn("size-4 mt-0.5 shrink-0", alert.color)} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white">{alert.rule}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">→ {alert.action}</p>
                </div>
                <span className={cn(
                  "text-[9px] font-bold rounded px-1.5 py-0.5 shrink-0",
                  alert.severity === "CRITICAL" ? "bg-red-900 text-red-300" :
                  alert.severity === "HIGH" ? "bg-amber-900 text-amber-300" :
                  "bg-yellow-900 text-yellow-300",
                )}>
                  {alert.severity}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
