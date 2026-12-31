import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Globe,
  Info,
  Layers,
  Network,
  RefreshCcw,
  Route as RouteIcon,
  Server,
  Settings,
  Shield,
  SlidersHorizontal,
  ToggleLeft,
  ToggleRight,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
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
import { integrationService, departmentService } from "@/services";
import { db } from "@/mock/store";
import { cn } from "@/lib/utils";
import type { Integration, IntegrationStatus } from "@/types";

export const Route = createFileRoute("/admin/gateway")({
  head: () => ({
    meta: [
      { title: "API Gateway — Admin Console | GovConnect" },
      { name: "description", content: "National Interoperability Gateway — routing, mappings, and quota management." },
    ],
  }),
  component: ApiGatewayPage,
});

const AUTH_COLOR: Record<string, string> = {
  JWT: "bg-purple-100 text-purple-700 border-purple-200",
  OAUTH2: "bg-blue-100 text-blue-700 border-blue-200",
  API_KEY: "bg-amber-100 text-amber-700 border-amber-200",
};

const TRANSFORM_COLOR: Record<string, string> = {
  DIRECT: "bg-slate-100 text-slate-700 border-slate-200",
  DATE_ISO: "bg-blue-100 text-blue-700 border-blue-200",
  UPPERCASE: "bg-purple-100 text-purple-700 border-purple-200",
  BOOLEAN_DERIVED: "bg-orange-100 text-orange-700 border-orange-200",
  CONCAT: "bg-teal-100 text-teal-700 border-teal-200",
};

const STATUS_NODE_COLOR: Record<string, string> = {
  CONNECTED: "border-emerald-400 bg-emerald-50 text-emerald-800",
  DEGRADED: "border-amber-400 bg-amber-50 text-amber-800",
  OFFLINE: "border-red-400 bg-red-50 text-red-800",
  MAINTENANCE: "border-blue-400 bg-blue-50 text-blue-800",
};

interface QuotaConfig {
  label: string;
  color: string;
  bg: string;
}

const QUOTA_NORMAL: QuotaConfig = { label: "NORMAL", color: "text-emerald-700", bg: "bg-emerald-500" };
const QUOTA_APPROACHING: QuotaConfig = { label: "APPROACHING LIMIT", color: "text-amber-700", bg: "bg-amber-500" };
const QUOTA_THROTTLED: QuotaConfig = { label: "THROTTLED", color: "text-red-700", bg: "bg-red-500" };

function getQuotaStatus(used: number, quota: number): { key: string; config: QuotaConfig } {
  const pct = (used / quota) * 100;
  if (pct >= 85) return { key: "THROTTLED", config: QUOTA_THROTTLED };
  if (pct >= 60) return { key: "APPROACHING", config: QUOTA_APPROACHING };
  return { key: "NORMAL", config: QUOTA_NORMAL };
}

function GatewayArchitecture({ integrations }: { integrations: Integration[] }) {
  const list = integrations;
  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-4 py-4 px-2">
      {/* Sources */}
      <div className="flex flex-col gap-3">
        {[
          { label: "Citizen Portal", icon: Users, color: "border-sky-300 bg-sky-50 text-sky-800" },
          { label: "Officer Desk", icon: Shield, color: "border-violet-300 bg-violet-50 text-violet-800" },
          { label: "Admin Console", icon: Settings, color: "border-slate-300 bg-slate-50 text-slate-800" },
        ].map((src) => (
          <div key={src.label} className={cn("flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-xs font-semibold", src.color)}>
            <src.icon className="size-3.5" />
            {src.label}
          </div>
        ))}
      </div>

      {/* Arrow left */}
      <div className="hidden lg:flex flex-col gap-3 items-center">
        {[0, 1, 2].map((i) => (
          <ArrowRight key={i} className="size-4 text-muted-foreground/50" />
        ))}
      </div>

      {/* Gateway Hub */}
      <div className="flex flex-col items-center gap-2">
        <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-primary bg-primary/10 px-6 py-5 text-center shadow-lg">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold text-primary-foreground uppercase tracking-wider">Hub</span>
          </div>
          <Layers className="size-8 text-primary mb-1" />
          <p className="font-bold text-sm text-foreground">API Gateway</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">National Interop. Hub</p>
          <div className="flex gap-1.5 mt-2 flex-wrap justify-center">
            <span className="rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">TLS 1.3</span>
            <span className="rounded border border-purple-300 bg-purple-50 px-1.5 py-0.5 text-[9px] font-semibold text-purple-700">JWT Relay</span>
            <span className="rounded border border-blue-300 bg-blue-50 px-1.5 py-0.5 text-[9px] font-semibold text-blue-700">Rate Limit</span>
          </div>
        </div>
      </div>

      {/* Arrow right */}
      <div className="hidden lg:flex flex-col gap-3 items-center">
        {list.slice(0, 5).map((_, i) => (
          <ArrowRight key={i} className="size-4 text-muted-foreground/50" />
        ))}
      </div>

      {/* Department APIs */}
      <div className="flex flex-col gap-2">
        {list.map((intg) => (
          <div key={intg.integrationId} className={cn(
            "flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-xs font-semibold",
            STATUS_NODE_COLOR[intg.status] ?? "border-slate-300 bg-slate-50 text-slate-800",
          )}>
            <span className={cn(
              "size-2 rounded-full shrink-0",
              intg.status === "CONNECTED" ? "bg-emerald-500" :
              intg.status === "DEGRADED" ? "bg-amber-500 animate-pulse" :
              intg.status === "OFFLINE" ? "bg-red-500 animate-pulse" : "bg-blue-500",
            )} />
            <Server className="size-3.5 shrink-0" />
            <span className="truncate max-w-[110px]">{intg.departmentName.replace(" Department", "")}</span>
            <span className={cn("ml-auto rounded border px-1 py-0.5 text-[9px]", AUTH_COLOR[intg.authType] ?? "bg-slate-100 text-slate-700 border-slate-200")}>
              {intg.authType}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApiGatewayPage() {
  const version = useStoreVersion();
  const integrationsApi = useApi(() => integrationService.list(), [version]);
  const mappingsApi = useApi(() => integrationService.mappings(), [version]);
  const deptsApi = useApi(() => departmentService.list(), [version]);

  const [activeView, setActiveView] = useState<"matrix" | "quota" | "mapping">("matrix");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const integrations = integrationsApi.data ?? db.integrations;
  const mappings = mappingsApi.data ?? db.mappings;
  const departments = deptsApi.data ?? db.departments;

  const filteredMappings = useMemo(
    () => (deptFilter === "ALL" ? mappings : mappings.filter((m) => m.departmentId === deptFilter)),
    [mappings, deptFilter],
  );

  const uniqueDepts = [...new Set(mappings.map((m) => m.departmentId))];
  const totalRequests = integrations.reduce((s, i) => s + i.requests24h, 0);
  const totalErrors = integrations.reduce((s, i) => s + i.errors24h, 0);
  const authTypesCount = new Set(integrations.map((i) => i.authType)).size;
  const avgLatency = integrations.length > 0
    ? Math.round(integrations.reduce((acc, i) => acc + i.avgLatencyMs, 0) / integrations.length)
    : 0;

  const handleToggle = async (intg: Integration) => {
    const nextStatus: IntegrationStatus = intg.status === "CONNECTED" ? "MAINTENANCE" : "CONNECTED";
    setTogglingId(intg.integrationId);
    try {
      await integrationService.setStatus(intg.departmentId, nextStatus);
      toast.success(`${intg.departmentName} → ${nextStatus}`);
      integrationsApi.reload();
    } catch {
      toast.error("Failed to update integration status.");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <AppShell role="ADMIN" title="API Gateway" breadcrumb={["Admin", "API Gateway"]}>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="API Gateway Console"
          title="National Interoperability Gateway"
          description="Manage data routing, field mappings, rate limiting, and authentication for all department API integrations."
          actions={
            <Button variant="outline" size="sm" onClick={() => { integrationsApi.reload(); mappingsApi.reload(); }} className="gap-1.5 text-xs">
              <RefreshCcw className="size-3.5" /> Refresh
            </Button>
          }
        />

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Routes" value={integrations.length} icon={RouteIcon} tone="default" />
          <StatCard label="Auth Protocols" value={authTypesCount} icon={Shield} tone="info" hint="JWT, OAuth2, API Key" />
          <StatCard label="Avg Response Time" value={`${avgLatency} ms`} icon={Zap} tone={avgLatency > 400 ? "warning" : "success"} />
          <StatCard label="24h Transactions" value={totalRequests.toLocaleString()} icon={Globe} tone="info" hint={`${totalErrors} errors`} />
        </div>

        {/* Architecture Diagram */}
        <Card>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Network className="size-4 text-primary" /> Gateway Architecture — Live Topology
              <Badge variant="outline" className="text-[9px] ml-auto border-emerald-300 bg-emerald-50 text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500 inline-block mr-1 animate-pulse" /> Live
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <GatewayArchitecture integrations={integrations} />
          </CardContent>
        </Card>

        {/* View Switcher */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-muted-foreground">View:</span>
          {[
            { id: "matrix" as const, label: "Integration Matrix", icon: SlidersHorizontal },
            { id: "quota" as const, label: "Rate & Quota", icon: Layers },
            { id: "mapping" as const, label: "Data Mappings", icon: GitBranch },
          ].map((v) => (
            <Button
              key={v.id}
              size="sm"
              variant={activeView === v.id ? "default" : "outline"}
              onClick={() => setActiveView(v.id)}
              className="h-8 text-xs gap-1.5"
            >
              <v.icon className="size-3.5" /> {v.label}
            </Button>
          ))}
        </div>

        {/* Integration Matrix */}
        {activeView === "matrix" && (
          <Card className="overflow-hidden">
            <CardHeader className="pb-2 pt-4 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Integration Health Matrix</CardTitle>
              <Badge variant="outline" className="text-[10px]">{integrations.length} integrations</Badge>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="text-xs font-semibold">Department API</TableHead>
                    <TableHead className="text-xs font-semibold hidden md:table-cell">Auth</TableHead>
                    <TableHead className="text-xs font-semibold hidden lg:table-cell">Format</TableHead>
                    <TableHead className="text-xs font-semibold hidden lg:table-cell">Version</TableHead>
                    <TableHead className="text-xs font-semibold">Uptime</TableHead>
                    <TableHead className="text-xs font-semibold hidden md:table-cell">Latency</TableHead>
                    <TableHead className="text-xs font-semibold">Status</TableHead>
                    <TableHead className="text-xs font-semibold text-right">Toggle</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {integrations.map((intg) => (
                    <TableRow key={intg.integrationId} className="text-xs hover:bg-muted/30">
                      <TableCell>
                        <div>
                          <p className="font-semibold text-foreground">{intg.departmentName}</p>
                          <p className="font-mono text-[10px] text-muted-foreground truncate max-w-[180px]">{intg.apiBaseUrl}</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-semibold", AUTH_COLOR[intg.authType] ?? "bg-slate-100 text-slate-700")}>
                          {intg.authType}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline" className="text-[9px]">{intg.dataFormat}</Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell font-mono text-[10px] text-muted-foreground">v{intg.version}</TableCell>
                      <TableCell>
                        <span className={cn("font-mono font-bold text-sm",
                          intg.uptimePercent >= 99 ? "text-emerald-600" :
                          intg.uptimePercent >= 95 ? "text-amber-600" : "text-red-600",
                        )}>
                          {intg.uptimePercent}%
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className={cn("font-mono font-semibold",
                          intg.avgLatencyMs < 300 ? "text-emerald-600" :
                          intg.avgLatencyMs < 500 ? "text-amber-600" : "text-red-600",
                        )}>
                          {intg.avgLatencyMs}ms
                        </span>
                      </TableCell>
                      <TableCell><StatusBadge status={intg.status} /></TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggle(intg)}
                          disabled={togglingId === intg.integrationId}
                          className="h-7 px-2 text-xs gap-1"
                        >
                          {intg.status === "CONNECTED"
                            ? <><ToggleRight className="size-3 text-emerald-600" /> Active</>
                            : <><ToggleLeft className="size-3 text-amber-600" /> Enable</>
                          }
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* Rate & Quota Panel */}
        {activeView === "quota" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {integrations.map((intg) => {
              const quota = intg.requests24h * 2;
              const usedPct = Math.round((intg.requests24h / quota) * 100);
              const { key: qKey, config: ql } = getQuotaStatus(intg.requests24h, quota);
              return (
                <Card key={intg.integrationId} className={cn(
                  "border",
                  qKey === "THROTTLED" ? "border-red-200 bg-red-50/30" :
                  qKey === "APPROACHING" ? "border-amber-200 bg-amber-50/30" :
                  "border-border",
                )}>
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-xs font-bold truncate">{intg.departmentName}</CardTitle>
                      <span className={cn("text-[9px] font-bold", ql.color)}>{ql.label}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pb-4">
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Used: {intg.requests24h.toLocaleString()}</span>
                        <span>Quota: {quota.toLocaleString()}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn("h-full rounded-full transition-all", ql.bg)}
                          style={{ width: `${usedPct}%` }}
                        />
                      </div>
                      <p className="text-right text-[10px] text-muted-foreground mt-1">{usedPct}% used</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">Errors/24h</p>
                        <p className="font-mono font-semibold text-foreground">{intg.errors24h}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Avg Latency</p>
                        <p className={cn("font-mono font-semibold",
                          intg.avgLatencyMs < 300 ? "text-emerald-600" :
                          intg.avgLatencyMs < 500 ? "text-amber-600" : "text-red-600",
                        )}>
                          {intg.avgLatencyMs}ms
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Data Mapping Engine */}
        {activeView === "mapping" && (
          <Card className="overflow-hidden">
            <CardHeader className="pb-3 pt-4 flex flex-row items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <GitBranch className="size-4 text-primary" /> Data Mapping Engine
              </CardTitle>
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant={deptFilter === "ALL" ? "default" : "outline"} onClick={() => setDeptFilter("ALL")} className="h-7 px-2.5 text-xs">All</Button>
                {uniqueDepts.map((d) => (
                  <Button key={d} size="sm" variant={deptFilter === d ? "default" : "outline"} onClick={() => setDeptFilter(d)} className="h-7 px-2.5 text-xs">{d}</Button>
                ))}
              </div>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="text-xs font-semibold">Department</TableHead>
                    <TableHead className="text-xs font-semibold">Source Field</TableHead>
                    <TableHead className="text-xs font-semibold text-center">Transformation</TableHead>
                    <TableHead className="text-xs font-semibold">Target Field</TableHead>
                    <TableHead className="text-xs font-semibold hidden md:table-cell">Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMappings.map((m) => {
                    const deptObj = departments.find((d) => d.departmentId === m.departmentId);
                    const deptLabel = deptObj ? deptObj.name : m.departmentId;
                    return (
                      <TableRow key={m.mappingId} className="text-xs hover:bg-muted/30">
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="text-[9px] font-mono">{m.departmentId}</Badge>
                            <span className="text-xs font-medium text-foreground truncate max-w-[120px]">{deptLabel}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-foreground font-semibold">{m.sourceField}</TableCell>
                        <TableCell className="text-center">
                          <span className={cn("rounded border px-2 py-0.5 text-[9px] font-bold", TRANSFORM_COLOR[m.transformation] ?? "bg-slate-100 text-slate-700")}>
                            {m.transformation}
                          </span>
                          <ArrowRight className="size-3 text-muted-foreground inline mx-1" />
                        </TableCell>
                        <TableCell className="font-mono text-primary font-semibold">{m.targetField}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground italic text-[10px]">
                          {m.notes ?? "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <div className="border-t bg-muted/20 px-4 py-2.5 flex items-center gap-2 text-xs text-muted-foreground">
              <Info className="size-3.5 text-primary shrink-0" />
              <span>All field transformations use data minimisation principles — only minimum necessary data crosses department boundaries.</span>
            </div>
          </Card>
        )}

        {/* Per-dept throughput chart */}
        <Card>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="size-4 text-primary" /> Per-Department Throughput (24h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {integrations.map((intg) => {
                const max = Math.max(...integrations.map((i) => i.requests24h), 1);
                const pct = (intg.requests24h / max) * 100;
                return (
                  <div key={intg.integrationId} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 truncate text-xs font-medium text-muted-foreground">
                      {intg.departmentName.replace(" Department", "")}
                    </span>
                    <div className="flex-1 h-5 bg-muted rounded overflow-hidden relative">
                      <div
                        className={cn("h-full rounded transition-all", intg.status === "CONNECTED" ? "bg-primary/70" : "bg-muted-foreground/30")}
                        style={{ width: `${pct}%` }}
                      />
                      <span className="absolute inset-0 flex items-center px-2 text-[10px] font-mono font-semibold">
                        {intg.requests24h.toLocaleString()} req
                      </span>
                    </div>
                    <span className={cn("w-10 shrink-0 text-right text-xs font-mono",
                      intg.errors24h === 0 ? "text-emerald-600" : intg.errors24h < 50 ? "text-amber-600" : "text-red-600",
                    )}>
                      {intg.errors24h} err
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
