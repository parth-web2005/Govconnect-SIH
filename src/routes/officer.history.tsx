import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileSearch,
  Filter,
  History,
  Info,
  RefreshCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  User,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { applicationService } from "@/services";
import { db } from "@/mock/store";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/officer/history")({
  head: () => ({
    meta: [
      { title: "Verification History — Officer Desk | GovConnect" },
      {
        name: "description",
        content: "Complete audit trail of officer decisions, data verifications, and sanctioning actions.",
      },
    ],
  }),
  component: VerificationHistoryPage,
});

// Render timeline bar (last 7 days)
function ActivitySparkline({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-0.5 h-8">
      {data.map((v, i) => (
        <div
          key={i}
          style={{ height: `${Math.max(4, (v / max) * 32)}px` }}
          className={cn(
            "flex-1 rounded-sm transition-all",
            i === data.length - 1 ? "bg-primary" : "bg-primary/30",
          )}
          title={`Day ${i + 1}: ${v} actions`}
        />
      ))}
    </div>
  );
}

// Decision pill
function DecisionChip({ status }: { status: string }) {
  const map: Record<string, { label: string; icon: typeof CheckCircle2; color: string }> = {
    APPROVED: { label: "Approved", icon: CheckCircle2, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
    REJECTED: { label: "Rejected", icon: XCircle, color: "text-red-700 bg-red-50 border-red-200" },
    INFO_REQUESTED: { label: "Info Requested", icon: AlertCircle, color: "text-amber-700 bg-amber-50 border-amber-200" },
    IN_VERIFICATION: { label: "In Verification", icon: FileSearch, color: "text-blue-700 bg-blue-50 border-blue-200" },
    UNDER_REVIEW: { label: "Under Review", icon: Eye, color: "text-purple-700 bg-purple-50 border-purple-200" },
    SUBMITTED: { label: "Received", icon: BadgeCheck, color: "text-sky-700 bg-sky-50 border-sky-200" },
  };
  const meta = map[status];
  if (!meta) return <StatusBadge status={status} />;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", meta.color)}>
      <meta.icon className="size-3" />
      {meta.label}
    </span>
  );
}

// Verification type tag
function VerificationTag({ source }: { source: string }) {
  const tags: Record<string, { label: string; color: string }> = {
    "DEP-REV": { label: "Revenue Verified", color: "bg-orange-50 border-orange-200 text-orange-700" },
    "DEP-EDU": { label: "Education Verified", color: "bg-indigo-50 border-indigo-200 text-indigo-700" },
    "DEP-HLT": { label: "Health Verified", color: "bg-rose-50 border-rose-200 text-rose-700" },
    "DEP-SW": { label: "Social Welfare", color: "bg-violet-50 border-violet-200 text-violet-700" },
    "DEP-TRN": { label: "Transport Verified", color: "bg-teal-50 border-teal-200 text-teal-700" },
    "SYSTEM": { label: "Auto-Verified", color: "bg-muted border-border text-muted-foreground" },
  };
  const t = tags[source] ?? { label: source, color: "bg-muted border-border text-muted-foreground" };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold", t.color)}>
      <ShieldCheck className="size-2.5" />
      {t.label}
    </span>
  );
}

function VerificationHistoryPage() {
  const version = useStoreVersion();
  const appsApi = useApi(() => applicationService.list(), [version]);
  const [query, setQuery] = useState("");
  const [decisionFilter, setDecisionFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");

  const apps = appsApi.data ?? [];
  const auditLogs = db.auditLogs;

  // Derive history entries from decided applications
  const historyEntries = useMemo(() => {
    return apps
      .filter((a) => ["APPROVED", "REJECTED", "INFO_REQUESTED", "IN_VERIFICATION", "UNDER_REVIEW", "SUBMITTED"].includes(a.status))
      .map((app) => ({
        id: app.applicationId,
        citizenId: app.citizenId,
        citizenName: app.citizenName,
        serviceName: app.serviceName,
        departmentId: app.departmentId,
        status: app.status,
        remarks: app.remarks,
        submittedAt: app.createdAt,
        decidedAt: app.updatedAt,
        reusedCount: app.reusedAttributeIds.length,
        documentsCount: app.documents.length,
      }));
  }, [apps]);

  const filtered = useMemo(() => {
    return historyEntries.filter((entry) => {
      const matchesQuery =
        !query ||
        entry.id.toLowerCase().includes(query.toLowerCase()) ||
        entry.citizenName.toLowerCase().includes(query.toLowerCase()) ||
        entry.serviceName.toLowerCase().includes(query.toLowerCase());

      const matchesDecision =
        decisionFilter === "ALL" ||
        (decisionFilter === "DECIDED" && ["APPROVED", "REJECTED"].includes(entry.status)) ||
        entry.status === decisionFilter;

      const matchesDept = departmentFilter === "ALL" || entry.departmentId === departmentFilter;

      return matchesQuery && matchesDecision && matchesDept;
    });
  }, [historyEntries, query, decisionFilter, departmentFilter]);

  // Stats
  const approved = historyEntries.filter((e) => e.status === "APPROVED").length;
  const rejected = historyEntries.filter((e) => e.status === "REJECTED").length;
  const pending = historyEntries.filter((e) => !["APPROVED", "REJECTED"].includes(e.status)).length;
  const totalReused = historyEntries.reduce((acc, e) => acc + e.reusedCount, 0);
  const approvalRate = historyEntries.filter((e) => ["APPROVED", "REJECTED"].includes(e.status)).length > 0
    ? Math.round((approved / (approved + rejected)) * 100)
    : null;

  // Sparkline (fake last-7-day activity from audit logs)
  const sparkData = [3, 5, 2, 8, 6, 4, auditLogs.length];

  const uniqueDepts = [...new Set(historyEntries.map((e) => e.departmentId))];

  // CSV export (mock)
  const handleExport = () => {
    const rows = [
      ["Application ID", "Citizen", "Service", "Department", "Status", "Submitted", "Decided", "Reused Docs"],
      ...filtered.map((e) => [e.id, e.citizenName, e.serviceName, e.departmentId, e.status, e.submittedAt, e.decidedAt, e.reusedCount]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "officer-verification-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell role="OFFICER" title="Verification History" breadcrumb={["Officer", "History"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Verification History & Audit Trail"
          description="Complete immutable record of all officer decisions, system verifications, and inter-department data exchanges processed under your jurisdiction."
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={appsApi.reload} className="gap-1.5 text-xs">
                <RefreshCcw className="size-3.5" /> Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5 text-xs">
                <Download className="size-3.5" /> Export CSV
              </Button>
            </div>
          }
        />

        {/* Overview Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Activity Sparkline */}
          <Card className="sm:col-span-2 lg:col-span-1 bg-gradient-to-br from-primary/5 to-background border-primary/20">
            <CardContent className="pt-4 px-4 pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Last 7 Days Activity</p>
              <div className="mt-2">
                <ActivitySparkline data={sparkData} />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{sparkData.reduce((a, b) => a + b)} total actions</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-200">
            <CardContent className="pt-4 px-4 pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Approval Rate</p>
              <p className="font-mono text-3xl font-bold text-emerald-700 mt-1">
                {approvalRate !== null ? `${approvalRate}%` : "—"}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="size-3 text-emerald-600" />
                <span className="text-xs text-emerald-700">{approved} approved</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-200">
            <CardContent className="pt-4 px-4 pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Rejected</p>
              <p className="font-mono text-3xl font-bold text-red-700 mt-1">{rejected}</p>
              <div className="flex items-center gap-1 mt-1">
                <TrendingDown className="size-3 text-red-600" />
                <span className="text-xs text-red-700">Rejected applications</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-sky-500/10 to-sky-500/5 border-sky-200">
            <CardContent className="pt-4 px-4 pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Docs Reused</p>
              <p className="font-mono text-3xl font-bold text-sky-700 mt-1">{totalReused}</p>
              <div className="flex items-center gap-1 mt-1">
                <ShieldCheck className="size-3 text-sky-600" />
                <span className="text-xs text-sky-700">Zero re-upload needed</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Audit Log Strip */}
        <Card>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <History className="size-4 text-primary" /> System Audit Log (Recent)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1.5">
              {auditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.auditId}
                  className={cn(
                    "flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-xs border",
                    log.status === "FAILED" || log.status === "DENIED"
                      ? "border-destructive/20 bg-destructive/5"
                      : "border-border bg-muted/30",
                  )}
                >
                  {/* Status dot */}
                  <span
                    className={cn(
                      "size-2 rounded-full shrink-0",
                      log.status === "SUCCESS" && "bg-emerald-500",
                      (log.status === "FAILED" || log.status === "DENIED") && "bg-destructive",
                    )}
                  />
                  <span className="font-mono text-[10px] text-muted-foreground shrink-0">{log.requestId}</span>
                  <span className="font-semibold text-foreground">{log.action}</span>
                  <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 ml-auto">{log.departmentId}</Badge>
                  <span className="text-[10px] text-muted-foreground">{formatDate(log.timestamp)}</span>
                  {log.status === "FAILED" || log.status === "DENIED" ? (
                    <ShieldAlert className="size-3 text-destructive" />
                  ) : (
                    <ShieldCheck className="size-3 text-emerald-500" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search application, citizen, or service…"
              className="pl-9 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="size-3.5 text-muted-foreground" />
            {[
              { id: "ALL", label: "All Records" },
              { id: "DECIDED", label: "Decided" },
              { id: "APPROVED", label: "Approved" },
              { id: "REJECTED", label: "Rejected" },
            ].map((tab) => (
              <Button
                key={tab.id}
                variant={decisionFilter === tab.id ? "default" : "outline"}
                size="sm"
                onClick={() => setDecisionFilter(tab.id)}
                className="h-7 px-2.5 text-xs"
              >
                {tab.label}
              </Button>
            ))}
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="ALL">All Departments</option>
              {uniqueDepts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* History Table */}
        {appsApi.loading && <LoadingState rows={5} />}
        {appsApi.error && <ErrorState error={appsApi.error} onRetry={appsApi.reload} />}

        {!appsApi.loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
            <History className="size-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No records found</p>
            <p className="text-xs text-muted-foreground mt-1">Adjust your filters to see verification history</p>
          </div>
        )}

        {!appsApi.loading && filtered.length > 0 && (
          <Card className="overflow-hidden">
            <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-semibold text-muted-foreground">
                {filtered.length} records · Immutable audit log
              </CardTitle>
              <Badge variant="outline" className="text-[10px] border-emerald-300 text-emerald-700 bg-emerald-50">
                <ShieldCheck className="mr-1 size-2.5" /> Tamper-proof
              </Badge>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="text-xs font-semibold">Application</TableHead>
                    <TableHead className="text-xs font-semibold">Citizen</TableHead>
                    <TableHead className="text-xs font-semibold hidden md:table-cell">Service</TableHead>
                    <TableHead className="text-xs font-semibold hidden lg:table-cell">Verification Source</TableHead>
                    <TableHead className="text-xs font-semibold">Decision</TableHead>
                    <TableHead className="text-xs font-semibold hidden sm:table-cell">Submitted</TableHead>
                    <TableHead className="text-xs font-semibold hidden lg:table-cell">Last Updated</TableHead>
                    <TableHead className="text-xs font-semibold hidden md:table-cell">Reused Docs</TableHead>
                    <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((entry) => (
                    <TableRow
                      key={entry.id}
                      className={cn(
                        "text-xs transition-colors",
                        entry.status === "REJECTED" && "bg-destructive/5 border-l-2 border-l-destructive/40",
                        entry.status === "APPROVED" && "border-l-2 border-l-emerald-400/60",
                      )}
                    >
                      {/* Application ID */}
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-xs font-bold">{entry.id}</span>
                          <span className="text-[10px] text-muted-foreground">{entry.departmentId}</span>
                        </div>
                      </TableCell>

                      {/* Citizen */}
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <div className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                            <User className="size-3" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground text-xs">{entry.citizenName}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">{entry.citizenId}</p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Service */}
                      <TableCell className="hidden md:table-cell text-sm font-medium">{entry.serviceName}</TableCell>

                      {/* Verification Source */}
                      <TableCell className="hidden lg:table-cell">
                        <VerificationTag source={entry.departmentId} />
                      </TableCell>

                      {/* Decision */}
                      <TableCell>
                        <DecisionChip status={entry.status} />
                        {entry.remarks && (
                          <p className="mt-1 text-[10px] text-muted-foreground italic truncate max-w-[180px]" title={entry.remarks}>
                            {entry.remarks}
                          </p>
                        )}
                      </TableCell>

                      {/* Submitted */}
                      <TableCell className="hidden sm:table-cell text-muted-foreground">{formatDate(entry.submittedAt)}</TableCell>

                      {/* Last Updated */}
                      <TableCell className="hidden lg:table-cell text-muted-foreground">{formatDate(entry.decidedAt)}</TableCell>

                      {/* Reused Docs */}
                      <TableCell className="hidden md:table-cell">
                        {entry.reusedCount > 0 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <ShieldCheck className="size-3" />
                            {entry.reusedCount} reused
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1">
                          <Link to="/citizen/track/$id" params={{ id: entry.id }}>
                            <Eye className="size-3" />
                            <span className="hidden sm:inline">View</span>
                            <ArrowUpRight className="size-3" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Footer summary */}
            <div className="flex flex-col gap-2 border-t bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 text-emerald-500" />
                <span>All entries are cryptographically signed and immutable</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="size-3" /> {approved} Approved
                </span>
                <span className="flex items-center gap-1 text-red-700">
                  <XCircle className="size-3" /> {rejected} Rejected
                </span>
                <span className="flex items-center gap-1 text-amber-700">
                  <Clock className="size-3" /> {pending} Pending
                </span>
              </div>
            </div>
          </Card>
        )}

        {/* Compliance Notice */}
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <Info className="size-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-800">
            <p className="font-semibold">RTI & Audit Compliance</p>
            <p className="mt-0.5 text-amber-700">
              All verification decisions are logged under the Right to Information Act. Citizens may request a copy of any decision record. Records are retained for 7 years.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
