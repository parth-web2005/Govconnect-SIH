import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  Info,
  MessageSquare,
  RefreshCcw,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  XCircle,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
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
import { applicationService, workflowService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { Application } from "@/types";

export const Route = createFileRoute("/officer/applications")({
  head: () => ({
    meta: [
      { title: "Applications — Officer Desk | GovConnect" },
      {
        name: "description",
        content: "Officer application review and sanctioning desk with advanced filtering.",
      },
    ],
  }),
  component: OfficerApplicationsPage,
});

const PRIORITY_MAP: Record<string, { label: string; color: string; icon: typeof AlertTriangle }> = {
  HIGH: { label: "High Priority", color: "text-red-600 bg-red-50 border-red-200", icon: AlertTriangle },
  MEDIUM: { label: "Medium", color: "text-amber-600 bg-amber-50 border-amber-200", icon: Clock },
  LOW: { label: "Low", color: "text-emerald-600 bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
};

function getPriority(app: Application): "HIGH" | "MEDIUM" | "LOW" {
  if (app.status === "INFO_REQUESTED") return "HIGH";
  if (app.status === "UNDER_REVIEW") return "HIGH";
  if (app.status === "IN_VERIFICATION") return "MEDIUM";
  if (app.status === "SUBMITTED") return "MEDIUM";
  return "LOW";
}

function ExpandedApplicationRow({ app }: { app: Application }) {
  const version = useStoreVersion();
  const workflowApi = useApi(() => workflowService.getByApplication(app.applicationId), [app.applicationId, version]);
  const workflow = workflowApi.data;

  return (
    <div className="grid gap-4 p-4 bg-muted/30 border-t border-dashed sm:grid-cols-2 lg:grid-cols-3">
      {/* Documents */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
          <FileCheck2 className="size-3" /> Documents Attached
        </p>
        {app.documents.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No documents – verified via API</p>
        ) : (
          <div className="space-y-1">
            {app.documents.map((doc) => (
              <div key={doc.documentId} className="flex items-center gap-2 text-xs">
                <ShieldCheck className="size-3 text-emerald-600 shrink-0" />
                <span className="font-medium">{doc.name}</span>
                <Badge variant="outline" className="text-[9px] border-emerald-300 text-emerald-600 px-1">Reused</Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Workflow Progress */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
          <Zap className="size-3" /> Workflow Stage
        </p>
        {workflowApi.loading && <p className="text-xs text-muted-foreground">Loading…</p>}
        {workflow && (
          <div className="space-y-1">
            {workflow.steps.slice(0, 4).map((step) => (
              <div key={step.stepId} className="flex items-center gap-2 text-xs">
                <span className={cn(
                  "size-1.5 rounded-full shrink-0",
                  step.status === "COMPLETED" && "bg-emerald-500",
                  step.status === "IN_PROGRESS" && "bg-primary animate-pulse",
                  step.status === "FAILED" && "bg-destructive",
                  step.status === "PENDING" && "bg-muted-foreground/30",
                )} />
                <span className={cn(
                  step.status === "COMPLETED" && "line-through text-muted-foreground",
                  step.status === "IN_PROGRESS" && "font-semibold text-primary",
                )}>
                  {step.name}
                </span>
              </div>
            ))}
            {workflow.steps.length > 4 && (
              <p className="text-[10px] text-muted-foreground">+{workflow.steps.length - 4} more steps</p>
            )}
          </div>
        )}
      </div>

      {/* Remarks */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
          <MessageSquare className="size-3" /> Officer Notes
        </p>
        {app.remarks ? (
          <div className="rounded-md bg-amber-50 border border-amber-200 px-2.5 py-2 text-xs text-amber-800">
            {app.remarks}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic">No remarks yet</p>
        )}
      </div>
    </div>
  );
}

function OfficerApplicationsPage() {
  const version = useStoreVersion();
  const appsApi = useApi(() => applicationService.list(), [version]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<"createdAt" | "priority">("priority");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const apps = appsApi.data ?? [];

  const handleDecision = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      await applicationService.decide(
        id,
        status,
        status === "APPROVED" ? "Approved by competent authority" : "Does not meet eligibility criteria"
      );
      toast.success(`Application ${id} → ${status}`);
      appsApi.reload();
    } catch {
      toast.error("Failed to update application status.");
    }
  };

  const filtered = useMemo(() => {
    let result = apps.filter((app) => {
      const matchesQuery =
        !query ||
        app.applicationId.toLowerCase().includes(query.toLowerCase()) ||
        app.serviceName.toLowerCase().includes(query.toLowerCase()) ||
        app.citizenName.toLowerCase().includes(query.toLowerCase()) ||
        app.citizenId.toLowerCase().includes(query.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "PENDING" && ["SUBMITTED", "IN_VERIFICATION", "UNDER_REVIEW", "INFO_REQUESTED"].includes(app.status)) ||
        app.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" || getPriority(app) === priorityFilter;

      return matchesQuery && matchesStatus && matchesPriority;
    });

    result = [...result].sort((a, b) => {
      if (sortField === "priority") {
        const pMap = { HIGH: 0, MEDIUM: 1, LOW: 2 };
        const diff = pMap[getPriority(a)] - pMap[getPriority(b)];
        return sortDir === "asc" ? diff : -diff;
      }
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortDir === "asc" ? diff : -diff;
    });

    return result;
  }, [apps, query, statusFilter, priorityFilter, sortField, sortDir]);

  const pendingCount = apps.filter((a) => ["SUBMITTED", "UNDER_REVIEW", "IN_VERIFICATION", "INFO_REQUESTED"].includes(a.status)).length;
  const approvedCount = apps.filter((a) => a.status === "APPROVED").length;
  const rejectedCount = apps.filter((a) => a.status === "REJECTED").length;
  const highPriorityCount = apps.filter((a) => getPriority(a) === "HIGH").length;

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
  };

  return (
    <AppShell role="OFFICER" title="Applications" breadcrumb={["Officer", "Applications"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Applications for Review"
          description="All citizen applications assigned to your department. Pre-verified facts from connected departments are already corroborated."
          actions={
            <Button variant="outline" size="sm" onClick={appsApi.reload} className="gap-1.5 text-xs">
              <RefreshCcw className="size-3.5" /> Refresh
            </Button>
          }
        />

        {/* Summary Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Pending Action", value: pendingCount, color: "from-amber-500/10 to-amber-500/5 border-amber-200", text: "text-amber-700", icon: Clock },
            { label: "High Priority", value: highPriorityCount, color: "from-red-500/10 to-red-500/5 border-red-200", text: "text-red-700", icon: AlertTriangle },
            { label: "Approved", value: approvedCount, color: "from-emerald-500/10 to-emerald-500/5 border-emerald-200", text: "text-emerald-700", icon: CheckCircle2 },
            { label: "Rejected", value: rejectedCount, color: "from-slate-500/10 to-slate-500/5 border-slate-200", text: "text-slate-700", icon: XCircle },
          ].map(({ label, value, color, text, icon: Icon }) => (
            <Card key={label} className={cn("bg-gradient-to-br border py-3", color)}>
              <CardContent className="px-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">{label}</p>
                  <p className={cn("font-mono text-2xl font-bold mt-0.5", text)}>{value}</p>
                </div>
                <Icon className={cn("size-6 opacity-40", text)} />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4 pb-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" aria-hidden />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by ID, name, or service…"
                  className="pl-9 text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1">
                  <Filter className="size-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-medium">Status:</span>
                </div>
                {[
                  { id: "ALL", label: "All" },
                  { id: "PENDING", label: "Pending" },
                  { id: "APPROVED", label: "Approved" },
                  { id: "REJECTED", label: "Rejected" },
                ].map((tab) => (
                  <Button
                    key={tab.id}
                    variant={statusFilter === tab.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter(tab.id)}
                    className="h-7 px-2.5 text-xs"
                  >
                    {tab.label}
                  </Button>
                ))}
                <div className="ml-2 flex items-center gap-1">
                  <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-medium">Priority:</span>
                </div>
                {["ALL", "HIGH", "MEDIUM", "LOW"].map((p) => (
                  <Button
                    key={p}
                    variant={priorityFilter === p ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPriorityFilter(p)}
                    className="h-7 px-2.5 text-xs"
                  >
                    {p}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        {appsApi.loading && <LoadingState rows={5} />}
        {appsApi.error && <ErrorState error={appsApi.error} onRetry={appsApi.reload} />}

        {!appsApi.loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
            <FileText className="size-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No applications match your filters</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting the search or status filters</p>
          </div>
        )}

        {!appsApi.loading && filtered.length > 0 && (
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                Showing {filtered.length} of {apps.length} applications
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => toggleSort("priority")} className="h-7 text-xs gap-1">
                  <TrendingUp className="size-3" /> Priority
                  {sortField === "priority" && (sortDir === "asc" ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => toggleSort("createdAt")} className="h-7 text-xs gap-1">
                  <Clock className="size-3" /> Date
                  {sortField === "createdAt" && (sortDir === "asc" ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
                </Button>
              </div>
            </CardHeader>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="text-xs font-semibold">Priority</TableHead>
                    <TableHead className="text-xs font-semibold">Application ID</TableHead>
                    <TableHead className="text-xs font-semibold">Applicant</TableHead>
                    <TableHead className="text-xs font-semibold hidden md:table-cell">Service</TableHead>
                    <TableHead className="text-xs font-semibold hidden lg:table-cell">Stage</TableHead>
                    <TableHead className="text-xs font-semibold hidden sm:table-cell">Submitted</TableHead>
                    <TableHead className="text-xs font-semibold">Status</TableHead>
                    <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((app) => {
                    const priority = getPriority(app);
                    const pMeta = PRIORITY_MAP[priority];
                    const isExpanded = expandedId === app.applicationId;
                    const canDecide = !["APPROVED", "REJECTED"].includes(app.status);

                    return (
                      <>
                        <TableRow
                          key={app.applicationId}
                          className={cn(
                            "cursor-pointer transition-colors",
                            isExpanded && "bg-primary/5",
                            priority === "HIGH" && "border-l-2 border-l-red-400",
                          )}
                          onClick={() => setExpandedId(isExpanded ? null : app.applicationId)}
                        >
                          {/* Priority */}
                          <TableCell>
                            {pMeta && (
                              <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold", pMeta.color)}>
                                <pMeta.icon className="size-2.5" />
                                {priority}
                              </span>
                            )}
                          </TableCell>

                          {/* App ID */}
                          <TableCell>
                            <span className="font-mono text-xs font-bold text-foreground">{app.applicationId}</span>
                          </TableCell>

                          {/* Applicant */}
                          <TableCell>
                            <div>
                              <p className="text-sm font-medium">{app.citizenName}</p>
                              <p className="text-[10px] font-mono text-muted-foreground">{app.citizenId}</p>
                            </div>
                          </TableCell>

                          {/* Service */}
                          <TableCell className="hidden md:table-cell text-sm">{app.serviceName}</TableCell>

                          {/* Stage */}
                          <TableCell className="hidden lg:table-cell">
                            <div className="flex items-center gap-1.5">
                              <span className="size-1.5 rounded-full bg-primary animate-pulse shrink-0" />
                              <span className="text-xs font-medium">{app.currentStage}</span>
                            </div>
                          </TableCell>

                          {/* Date */}
                          <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">{formatDate(app.createdAt)}</TableCell>

                          {/* Status */}
                          <TableCell><StatusBadge status={app.status} /></TableCell>

                          {/* Actions */}
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                              {canDecide && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => handleDecision(app.applicationId, "APPROVED")}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-7 px-2.5 gap-1"
                                  >
                                    <CheckCircle2 className="size-3" /> Approve
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => handleDecision(app.applicationId, "REJECTED")}
                                    className="text-xs h-7 px-2.5 gap-1"
                                  >
                                    <XCircle className="size-3" /> Reject
                                  </Button>
                                </>
                              )}
                              <Button asChild variant="ghost" size="sm" className="text-xs h-7 px-2">
                                <Link to="/citizen/track/$id" params={{ id: app.applicationId }}>
                                  <Eye className="size-3" />
                                </Link>
                              </Button>
                              <Button variant="ghost" size="sm" className="text-xs h-7 px-2">
                                {isExpanded ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>

                        {/* Expanded Row */}
                        {isExpanded && (
                          <TableRow key={`${app.applicationId}-expanded`} className="hover:bg-transparent">
                            <TableCell colSpan={8} className="p-0">
                              <ExpandedApplicationRow app={app} />
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Footer */}
            <div className="border-t bg-muted/20 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Shield className="size-3.5 text-emerald-500" />
                <span>All facts pre-corroborated via National Interoperability Hub</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Info className="size-3.5" />
                <span>Click any row to expand details</span>
              </div>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
