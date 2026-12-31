import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bell,
  CheckCircle2,
  Clock,
  Database,
  Gauge,
  GitBranch,
  Globe,
  Landmark,
  Network,
  PlugZap,
  RefreshCcw,
  Route as RouteIcon,
  ScrollText,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Workflow as WorkflowIcon,
  Zap,
} from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { departmentService, integrationService, auditService } from "@/services";
import { db } from "@/mock/store";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Interoperability Console — Sarvjan Saathi" },
      {
        name: "description",
        content: "Platform administrator console for monitoring government department APIs and cross-department workflows.",
      },
    ],
  }),
  component: AdminDashboard,
});

const STATUS_COLOR: Record<string, string> = {
  CONNECTED: "bg-emerald-500",
  DEGRADED: "bg-amber-500 animate-pulse",
  OFFLINE: "bg-red-500 animate-pulse",
  MAINTENANCE: "bg-blue-500",
};

function AdminDashboard() {
  const version = useStoreVersion();
  const depts = useApi(() => departmentService.list(), [version]);
  const integrations = useApi(() => integrationService.list(), [version]);
  const audits = useApi(() => auditService.list(), [version]);

  const departmentsList = depts.data ?? [];
  const integrationsList = integrations.data ?? [];
  const auditsList = (audits.data ?? []).slice(0, 5);
  const recentTransactions = db.transactions.slice(0, 4);

  const connectedCount = integrationsList.filter((i) => i.status === "CONNECTED").length;
  const offlineCount = integrationsList.filter((i) => i.status === "OFFLINE" || i.status === "DEGRADED").length;
  const totalRequests24h = integrationsList.reduce((s, i) => s + i.requests24h, 0);
  const totalErrors24h = integrationsList.reduce((s, i) => s + i.errors24h, 0);
  const avgLatency = integrationsList.length > 0
    ? Math.round(integrationsList.reduce((s, i) => s + i.avgLatencyMs, 0) / integrationsList.length)
    : 0;

  // Quick nav cards
  const quickNavCards = [
    {
      title: "Notification Hub",
      desc: "Emergency bulletins, alerts & inter-dept messaging",
      icon: Bell,
      to: "/admin/hub" as const,
      color: "from-blue-500/10 to-blue-500/5 border-blue-200 hover:border-blue-400",
      iconBg: "bg-blue-100 text-blue-700",
      badge: "Real-time Hub",
      badgeColor: "bg-blue-100 text-blue-700 border-blue-200",
    },
    {
      title: "API Monitoring",
      desc: "Live health, latency & transaction logs",
      icon: Gauge,
      to: "/admin/monitoring" as const,
      color: "from-primary/10 to-primary/5 border-primary/20 hover:border-primary/40",
      iconBg: "bg-primary/10 text-primary",
      badge: offlineCount > 0 ? `${offlineCount} alerts` : "All clear",
      badgeColor: offlineCount > 0 ? "bg-red-100 text-red-700 border-red-200" : "bg-emerald-100 text-emerald-700 border-emerald-200",
    },
    {
      title: "API Gateway",
      desc: "Data mappings, quotas & routing rules",
      icon: RouteIcon,
      to: "/admin/gateway" as const,
      color: "from-violet-500/10 to-violet-500/5 border-violet-200 hover:border-violet-400",
      iconBg: "bg-violet-100 text-violet-700",
      badge: `${integrationsList.length} routes`,
      badgeColor: "bg-violet-100 text-violet-700 border-violet-200",
    },
    {
      title: "Dept Simulator",
      desc: "Test & simulate API calls in isolation",
      icon: PlugZap,
      to: "/admin/simulator" as const,
      color: "from-amber-500/10 to-amber-500/5 border-amber-200 hover:border-amber-400",
      iconBg: "bg-amber-100 text-amber-700",
      badge: "Mission Control",
      badgeColor: "bg-amber-100 text-amber-700 border-amber-200",
    },
    {
      title: "Failure & Resilience",
      desc: "Circuit breakers, SLA & incident timeline",
      icon: ShieldAlert,
      to: "/admin/resilience" as const,
      color: "from-red-500/10 to-red-500/5 border-red-200 hover:border-red-400",
      iconBg: "bg-red-100 text-red-700",
      badge: offlineCount > 0 ? `${offlineCount} incidents` : "SRE Console",
      badgeColor: offlineCount > 0 ? "bg-red-100 text-red-700 border-red-200" : "bg-slate-100 text-slate-700 border-slate-200",
    },
    {
      title: "Audit & Governance",
      desc: "Cryptographic audit trail & compliance logs",
      icon: ScrollText,
      to: "/admin/audit" as const,
      color: "from-emerald-500/10 to-emerald-500/5 border-emerald-200 hover:border-emerald-400",
      iconBg: "bg-emerald-100 text-emerald-700",
      badge: "CERT-In 2024",
      badgeColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    },
    {
      title: "Cyber Treasury & Reconciliation",
      desc: "Bharatkosh batches, RBI scroll settlement & statutory revenue",
      icon: Landmark,
      to: "/admin/treasury" as const,
      color: "from-teal-500/10 to-teal-500/5 border-teal-200 hover:border-teal-400",
      iconBg: "bg-teal-100 text-teal-700",
      badge: "RBI Reconciled",
      badgeColor: "bg-teal-100 text-teal-700 border-teal-200",
    },
  ];

  return (
    <AppShell role="ADMIN" title="Admin Interoperability Console" breadcrumb={["Admin", "Console"]}>
      <div className="space-y-6">
        {/* Header */}
        <SectionHeader
          eyebrow="National Interoperability Platform Administrator"
          title="Command & Control Dashboard"
          description="Real-time monitoring of connected department APIs, cryptographic verification pipelines, and cross-department data exchange. Full operational visibility across all state departments."
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => { depts.reload(); integrations.reload(); audits.reload(); }}
              className="gap-1.5 text-xs"
            >
              <RefreshCcw className="size-3.5" /> Refresh Status
            </Button>
          }
        />

        {/* Government Branding Strip */}
        <div className="relative overflow-hidden rounded-xl border bg-gradient-to-r from-slate-900 via-primary/90 to-slate-900 px-5 py-4 text-white">
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: "repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)", backgroundSize: "8px 8px" }}
          />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                <div className="h-8 w-2 rounded-sm bg-[#FF9933]" />
                <div className="h-8 w-2 rounded-sm bg-white/30" />
                <div className="h-8 w-2 rounded-sm bg-[#138808]" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-widest uppercase opacity-70">Government of India</p>
                <p className="text-base font-bold">Sarvjan Saathi — National Interoperability Hub</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold">Platform Online</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs">
                <ShieldCheck className="size-3.5 text-emerald-400" />
                <span className="font-semibold">SHA-256 Verified</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs">
                <Globe className="size-3.5 text-sky-300" />
                <span className="font-semibold">CERT-In Compliant</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Connected Departments" value={connectedCount} icon={Network} tone="success" hint={`${departmentsList.length} total registered`} />
          <StatCard label="24h API Requests" value={totalRequests24h.toLocaleString()} icon={Activity} tone="info" hint="Across all integrations" />
          <StatCard label="Avg Gateway Latency" value={`${avgLatency} ms`} icon={Gauge} tone={avgLatency > 400 ? "warning" : "default"} hint="All department APIs" />
          <StatCard label="24h Errors" value={totalErrors24h} icon={ShieldAlert} tone={totalErrors24h > 50 ? "danger" : "success"} hint={`${((totalErrors24h / Math.max(totalRequests24h, 1)) * 100).toFixed(1)}% error rate`} />
        </div>

        {/* Quick Nav Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickNavCards.map((card) => (
            <Link key={card.to} to={card.to}>
              <Card className={cn(
                "group cursor-pointer bg-gradient-to-br transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 h-full",
                card.color,
              )}>
                <CardContent className="pt-4 pb-4 px-4 flex flex-col h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className={cn("rounded-xl p-2.5", card.iconBg)}>
                      <card.icon className="size-5" />
                    </div>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0", card.badgeColor)}>
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-foreground">{card.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 flex-1">{card.desc}</p>
                  <div className="flex items-center gap-1 mt-3 text-xs font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Open Console <ArrowRight className="size-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Department Integration Status */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3 pt-4 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Network className="size-4 text-primary" />
                Department Integration Status
              </CardTitle>
              <Badge variant="outline" className="text-[10px]">
                {connectedCount}/{integrationsList.length} Online
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {integrationsList.map((intg) => {
                  const errorRate = intg.requests24h > 0
                    ? ((intg.errors24h / intg.requests24h) * 100).toFixed(1)
                    : "0.0";
                  return (
                    <div key={intg.integrationId} className={cn(
                      "py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg px-2 my-0.5 transition-colors hover:bg-muted/30",
                    )}>
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={cn("size-2.5 rounded-full shrink-0", STATUS_COLOR[intg.status] ?? "bg-slate-400")} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-sm text-foreground truncate">{intg.departmentName}</p>
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 shrink-0">{intg.authType}</Badge>
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 shrink-0">{intg.dataFormat}</Badge>
                            <span className="text-[10px] text-muted-foreground font-mono shrink-0">v{intg.version}</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground font-mono mt-0.5 truncate">{intg.apiBaseUrl}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
                        <div className="text-right">
                          <p className="text-[10px] text-muted-foreground">Uptime</p>
                          <p className={cn("font-mono font-bold", intg.uptimePercent >= 99 ? "text-emerald-600" : intg.uptimePercent >= 95 ? "text-amber-600" : "text-red-600")}>
                            {intg.uptimePercent}%
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-muted-foreground">Latency</p>
                          <p className={cn("font-mono font-bold", intg.avgLatencyMs < 300 ? "text-emerald-600" : intg.avgLatencyMs < 500 ? "text-amber-600" : "text-red-600")}>
                            {intg.avgLatencyMs}ms
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-muted-foreground">Errors/24h</p>
                          <p className="font-mono font-bold text-foreground">{errorRate}%</p>
                        </div>
                        <StatusBadge status={intg.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pt-3 mt-2 border-t">
                <Button asChild variant="outline" size="sm" className="w-full text-xs gap-1.5">
                  <Link to="/admin/monitoring">
                    View Full API Monitoring Dashboard <ArrowRight className="size-3" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Recent Transactions */}
            <Card>
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="size-4 text-primary" /> Recent API Transactions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentTransactions.map((trx) => (
                  <div key={trx.transactionId} className={cn(
                    "rounded-lg border px-2.5 py-2 text-xs space-y-1",
                    trx.status === "FAILED" ? "border-red-200 bg-red-50/50" :
                    trx.status === "QUEUED" || trx.status === "RETRYING" ? "border-amber-200 bg-amber-50/50" :
                    "border-border bg-muted/20",
                  )}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-muted-foreground">{trx.requestId}</span>
                      <span className={cn(
                        "rounded px-1.5 py-0.5 text-[9px] font-bold",
                        trx.httpStatus === 200 ? "bg-emerald-100 text-emerald-700" :
                        trx.httpStatus >= 500 ? "bg-red-100 text-red-700" :
                        "bg-amber-100 text-amber-700",
                      )}>
                        {trx.httpStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium text-foreground">
                      <span className="truncate">{trx.source}</span>
                      <ArrowRight className="size-2.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">{trx.destination}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="font-mono text-[10px] truncate">{trx.endpoint}</span>
                      <span className="shrink-0">{trx.responseTimeMs}ms</span>
                    </div>
                  </div>
                ))}
                <Button asChild variant="ghost" size="sm" className="w-full text-xs gap-1">
                  <Link to="/admin/monitoring">All Transactions <ArrowRight className="size-3" /></Link>
                </Button>
              </CardContent>
            </Card>

            {/* Recent Audit Events */}
            <Card>
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Activity className="size-4 text-primary" /> Audit Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {auditsList.map((log) => (
                  <div key={log.auditId} className={cn(
                    "flex items-start gap-2 rounded-lg border px-2.5 py-2 text-xs",
                    log.status === "FAILED" || log.status === "DENIED" ? "border-red-200 bg-red-50/50" : "border-border bg-muted/20",
                  )}>
                    {log.status === "SUCCESS" ? (
                      <BadgeCheck className="size-3.5 text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <ShieldAlert className="size-3.5 text-red-500 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{log.action}</p>
                      <p className="text-[10px] text-muted-foreground">{log.actor} · {log.departmentId}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Platform Compliance */}
            <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-200">
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-sm flex items-center gap-2 text-emerald-800">
                  <ShieldCheck className="size-4" /> Platform Compliance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { label: "Data Minimisation", status: "Active" },
                  { label: "Consent Enforcement", status: "Active" },
                  { label: "SHA-256 Integrity", status: "Verified" },
                  { label: "CERT-In Guidelines", status: "Compliant" },
                  { label: "RTI Act Section 4", status: "Compliant" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="size-3" /> {item.status}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Request Volume Mini Chart */}
        <Card>
          <CardHeader className="pb-3 pt-4 flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" /> 12-Hour API Request Volume
            </CardTitle>
            <Badge variant="outline" className="text-[10px]">Live Feed</Badge>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-16">
              {[180, 220, 165, 310, 275, 330, 290, 400, 380, 350, 420, 390].map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className={cn("w-full rounded-t-sm transition-all", i === 11 ? "bg-primary" : "bg-primary/30")}
                    style={{ height: `${(v / 420) * 56}px` }}
                  />
                  {i % 3 === 0 && (
                    <span className="text-[8px] text-muted-foreground">{`${String((new Date().getHours() - 11 + i + 24) % 24).padStart(2, "0")}h`}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
              <span>12 hours ago</span>
              <span className="flex items-center gap-1 text-primary font-medium">
                <span className="size-1.5 rounded-full bg-primary" /> Current
              </span>
              <span>Now</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
