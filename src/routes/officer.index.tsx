import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  History,
  RefreshCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Workflow as WorkflowIcon,
  XCircle,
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
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { applicationService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/mock/store";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/officer/")({
  head: () => ({
    meta: [
      { title: "Officer Verification Desk — Sarvjan Saathi" },
      {
        name: "description",
        content: "Department officer desk for reviewing pre-verified citizen applications and issuing sanctions.",
      },
    ],
  }),
  component: OfficerDashboard,
});

function OfficerDashboard() {
  const version = useStoreVersion();
  const { session } = useAuth();
  const apps = useApi(() => applicationService.list(), [version]);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const applications = apps.data ?? [];
  const auditLogs = db.auditLogs.slice(0, 4);

  const handleDecision = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      await applicationService.decide(
        id,
        status,
        status === "APPROVED" ? "Approved by competent authority" : "Incomplete eligibility criteria"
      );
      toast.success(`Application ${id} marked as ${status}.`);
      apps.reload();
    } catch {
      toast.error("Failed to update application.");
    }
  };

  const filtered = applications.filter((a) => {
    if (filterStatus === "ALL") return true;
    return a.status === filterStatus;
  });

  const pendingCount = applications.filter((a) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW" || a.status === "IN_VERIFICATION").length;
  const approvedCount = applications.filter((a) => a.status === "APPROVED").length;
  const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;
  const infoRequestedCount = applications.filter((a) => a.status === "INFO_REQUESTED").length;

  const quickNavCards = [
    {
      title: "Applications",
      desc: "Review & sanction citizen applications",
      icon: FileCheck2,
      to: "/officer/applications" as const,
      color: "from-primary/10 to-primary/5 border-primary/20 hover:border-primary/40",
      iconColor: "text-primary bg-primary/10",
      badge: pendingCount > 0 ? `${pendingCount} pending` : null,
      badgeColor: "bg-amber-100 text-amber-700 border-amber-200",
    },
    {
      title: "Workflow Monitor",
      desc: "Live cross-department pipeline tracking",
      icon: WorkflowIcon,
      to: "/officer/workflows" as const,
      color: "from-violet-500/10 to-violet-500/5 border-violet-200 hover:border-violet-400",
      iconColor: "text-violet-700 bg-violet-100",
      badge: "Live",
      badgeColor: "bg-violet-100 text-violet-700 border-violet-200",
    },
    {
      title: "Verification History",
      desc: "Immutable audit trail & decision log",
      icon: History,
      to: "/officer/history" as const,
      color: "from-emerald-500/10 to-emerald-500/5 border-emerald-200 hover:border-emerald-400",
      iconColor: "text-emerald-700 bg-emerald-100",
      badge: `${approvedCount + rejectedCount} decided`,
      badgeColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    },
  ];

  return (
    <AppShell role="OFFICER" title="Officer Verification Desk" breadcrumb={["Officer", "Desk"]}>
      <div className="space-y-6">
        {/* Header */}
        <SectionHeader
          eyebrow={session?.user?.designation ? `Verification Officer · ${session.user.designation}` : "Verification Officer"}
          title={session?.user?.name || "Officer Desk"}
          description="Review pre-verified citizen applications. All inter-department facts are automatically corroborated via the National Interoperability Hub — you review intent and eligibility, not raw documents."
          actions={
            <Button variant="outline" size="sm" onClick={apps.reload} className="gap-1.5 text-xs">
              <RefreshCcw className="size-3.5" /> Refresh Desk
            </Button>
          }
        />

        {/* Tricolor Compliance Strip */}
        <div className="flex items-center gap-3 rounded-xl border bg-gradient-to-r from-orange-500/5 via-white/5 to-green-500/5 px-4 py-3 border-primary/10">
          <div className="flex gap-0.5">
            <div className="h-5 w-1.5 rounded-sm bg-[#FF9933]" />
            <div className="h-5 w-1.5 rounded-sm bg-muted-foreground/20" />
            <div className="h-5 w-1.5 rounded-sm bg-[#138808]" />
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">सर्वजन साथी (Sarvjan Saathi)</span> — Unified Citizen Service Platform · Government of India
          </p>
          <Badge variant="outline" className="ml-auto text-[9px] border-emerald-300 text-emerald-700 bg-emerald-50 px-2">
            <ShieldCheck className="size-2.5 mr-1" /> Secure Session
          </Badge>
        </div>

        {/* Stats Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Pending Review"
            value={pendingCount}
            icon={Clock}
            tone={pendingCount > 0 ? "warning" : "default"}
            hint={pendingCount > 0 ? "Requires action" : "Queue clear"}
          />
          <StatCard
            label="Sanctioned / Approved"
            value={approvedCount}
            icon={CheckCircle2}
            tone="success"
            hint="Auto-notified to citizen"
          />
          <StatCard
            label="Info Requested"
            value={infoRequestedCount}
            icon={ShieldAlert}
            tone={infoRequestedCount > 0 ? "warning" : "default"}
            hint="Waiting for citizen"
          />
          <StatCard
            label="Pre-Corroborated"
            value="100%"
            icon={ShieldCheck}
            tone="success"
            hint="Via Interoperability Hub"
          />
        </div>

        {/* Quick Navigation Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {quickNavCards.map((card) => (
            <Link key={card.to} to={card.to}>
              <Card className={cn(
                "group cursor-pointer bg-gradient-to-br transition-all duration-200 hover:shadow-md hover:-translate-y-0.5",
                card.color,
              )}>
                <CardContent className="pt-4 pb-4 px-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className={cn("rounded-xl p-2.5", card.iconColor)}>
                      <card.icon className="size-5" />
                    </div>
                    {card.badge && (
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", card.badgeColor)}>
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm text-foreground">{card.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{card.desc}</p>
                  <div className="flex items-center gap-1 mt-3 text-xs font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Open <ArrowRight className="size-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Applications Queue + Audit Log (side by side on large screens) */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Applications List */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <FileCheck2 className="size-4 text-primary" />
                Applications for Review
              </CardTitle>
              <div className="flex items-center gap-1">
                {["ALL", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"].map((st) => (
                  <Button
                    key={st}
                    variant={filterStatus === st ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus(st)}
                    className="text-[10px] h-6 px-2"
                  >
                    {st === "UNDER_REVIEW" ? "Review" : st === "SUBMITTED" ? "New" : st}
                  </Button>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-xs">
                  <FileText className="size-8 mx-auto mb-2 opacity-30" />
                  No applications for "{filterStatus}".
                </div>
              ) : (
                <div className="divide-y text-xs">
                  {filtered.slice(0, 6).map((app) => (
                    <div key={app.applicationId} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-foreground text-sm">{app.applicationId}</span>
                          <StatusBadge status={app.status} />
                          <span className="text-[10px] text-muted-foreground">{formatDate(app.createdAt)}</span>
                        </div>
                        <h4 className="font-semibold text-sm text-foreground truncate">{app.serviceName}</h4>
                        <p className="text-muted-foreground">
                          Citizen: <span className="font-medium text-foreground">{app.citizenName}</span>
                          {" "}({app.citizenId}) · Stage:{" "}
                          <span className="text-primary font-medium">{app.currentStage}</span>
                        </p>
                        {/* Pre-verified indicator */}
                        {app.reusedAttributeIds && app.reusedAttributeIds.length > 0 && (
                          <div className="flex items-center gap-1 text-emerald-700">
                            <ShieldCheck className="size-2.5" />
                            <span className="text-[10px]">{app.reusedAttributeIds.length} attributes pre-corroborated</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {app.status !== "APPROVED" && app.status !== "REJECTED" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleDecision(app.applicationId, "APPROVED")}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-xs h-7 px-2.5"
                            >
                              <CheckCircle2 className="size-3" /> Approve
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDecision(app.applicationId, "REJECTED")}
                              className="gap-1 text-xs h-7 px-2.5"
                            >
                              <XCircle className="size-3" /> Reject
                            </Button>
                          </>
                        )}
                        <Button asChild variant="outline" size="sm" className="text-xs h-7 px-2.5 gap-1">
                          <Link to="/citizen/track/$id" params={{ id: app.applicationId }}>
                            <Eye className="size-3" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {filtered.length > 6 && (
                <div className="pt-3 border-t">
                  <Button asChild variant="outline" size="sm" className="w-full text-xs gap-1.5">
                    <Link to="/officer/applications">
                      View All {filtered.length} Applications <ArrowRight className="size-3" />
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right Column: Audit Log + Stats */}
          <div className="space-y-4">
            {/* Recent Audit */}
            <Card>
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Activity className="size-4 text-primary" /> Recent System Events
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {auditLogs.map((log) => (
                  <div
                    key={log.auditId}
                    className={cn(
                      "rounded-lg border px-2.5 py-2 text-xs",
                      log.status === "FAILED" || log.status === "DENIED"
                        ? "border-destructive/20 bg-destructive/5"
                        : "border-border bg-muted/30",
                    )}
                  >
                    <div className="flex items-center gap-1.5 justify-between">
                      <span className="font-semibold truncate">{log.action}</span>
                      {log.status === "FAILED" || log.status === "DENIED" ? (
                        <ShieldAlert className="size-3 text-destructive shrink-0" />
                      ) : (
                        <BadgeCheck className="size-3 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-muted-foreground">
                      <span className="font-mono text-[10px]">{log.requestId}</span>
                      <span>·</span>
                      <span className="text-[10px]">{log.departmentId}</span>
                    </div>
                  </div>
                ))}
                <Button asChild variant="ghost" size="sm" className="w-full text-xs gap-1 mt-1">
                  <Link to="/officer/history">
                    Full Audit Log <ArrowRight className="size-3" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Interoperability Status */}
            <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-200">
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-sm flex items-center gap-2 text-emerald-800">
                  <Zap className="size-4" /> Interop Hub Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { dept: "Revenue API", status: "Online", latency: "214ms" },
                  { dept: "Education API", status: "Online", latency: "287ms" },
                  { dept: "Health API", status: "Online", latency: "402ms" },
                  { dept: "Social Welfare", status: "Maintenance", latency: "—" },
                ].map((item) => (
                  <div key={item.dept} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className={cn(
                        "size-1.5 rounded-full",
                        item.status === "Online" ? "bg-emerald-500" : "bg-amber-500 animate-pulse",
                      )} />
                      <span className="font-medium">{item.dept}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-mono text-[10px]">{item.latency}</span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[9px] px-1.5 h-4",
                          item.status === "Online"
                            ? "border-emerald-300 text-emerald-700 bg-emerald-50"
                            : "border-amber-300 text-amber-700 bg-amber-50",
                        )}
                      >
                        {item.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-1.5 pt-1 border-t border-emerald-200 text-[10px] text-emerald-700">
                  <TrendingUp className="size-3" />
                  <span>Avg uptime: 99.1% last 24h</span>
                </div>
              </CardContent>
            </Card>

            {/* Performance */}
            <Card>
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <UserCheck className="size-4 text-primary" /> Your Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { label: "Avg. Decision Time", value: "1.2 days" },
                  { label: "Approval Rate", value: approvedCount + rejectedCount > 0 ? `${Math.round((approvedCount / (approvedCount + rejectedCount)) * 100)}%` : "—" },
                  { label: "Cases This Month", value: applications.length },
                  { label: "Zero Re-uploads", value: "✓ GovLocker" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-xs border-b border-border/40 pb-1.5 last:border-0 last:pb-0">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-semibold text-foreground font-mono">{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
