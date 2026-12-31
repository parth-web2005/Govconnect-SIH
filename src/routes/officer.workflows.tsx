import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Filter,
  GitBranch,
  Globe,
  Info,
  Layers,
  RefreshCcw,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
  Workflow as WorkflowIcon,
  Zap,
} from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { applicationService, workflowService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { Workflow, WorkflowStep } from "@/types";

export const Route = createFileRoute("/officer/workflows")({
  head: () => ({
    meta: [
      { title: "Workflow Monitor — Officer Desk | GovConnect" },
      {
        name: "description",
        content: "Live cross-department workflow monitoring with bottleneck detection.",
      },
    ],
  }),
  component: WorkflowMonitorPage,
});

// Visual step colors
const stepStatusStyle: Record<string, string> = {
  COMPLETED: "bg-emerald-500 text-white border-emerald-600",
  IN_PROGRESS: "bg-primary text-primary-foreground border-primary animate-pulse",
  FAILED: "bg-destructive text-destructive-foreground border-destructive",
  SKIPPED: "bg-muted text-muted-foreground border-border",
  PENDING: "bg-background text-muted-foreground border-border",
};

const stepLineStyle: Record<string, string> = {
  COMPLETED: "bg-emerald-400",
  IN_PROGRESS: "bg-primary/50",
  FAILED: "bg-destructive/50",
  SKIPPED: "bg-muted",
  PENDING: "bg-border",
};

function WorkflowTimeline({ steps, currentStepIndex }: { steps: WorkflowStep[]; currentStepIndex: number }) {
  const completed = steps.filter((s) => s.status === "COMPLETED").length;
  const progress = Math.round((completed / steps.length) * 100);

  return (
    <div className="space-y-3">
      {/* Progress Bar */}
      <div className="flex items-center gap-2">
        <Progress value={progress} className="h-1.5 flex-1" />
        <span className="text-xs font-mono font-semibold text-muted-foreground shrink-0">{progress}%</span>
      </div>

      {/* Steps */}
      <div className="relative flex items-start gap-0 overflow-x-auto pb-2">
        {steps.map((step, idx) => {
          const isActive = idx === currentStepIndex;
          const isFuture = idx > currentStepIndex && step.status === "PENDING";
          return (
            <div key={step.stepId} className="flex flex-col items-center min-w-[80px] flex-1">
              {/* Node + Connector */}
              <div className="flex w-full items-center">
                {idx > 0 && (
                  <div className={cn("h-0.5 flex-1 transition-all", stepLineStyle[steps[idx - 1]?.status ?? "PENDING"])} />
                )}
                <div
                  className={cn(
                    "size-7 rounded-full border-2 flex items-center justify-center text-[10px] font-bold shrink-0 transition-all",
                    stepStatusStyle[step.status],
                    isActive && "ring-2 ring-primary/40 ring-offset-1",
                  )}
                  title={step.name}
                >
                  {step.status === "COMPLETED" ? (
                    <CheckCircle2 className="size-3.5" />
                  ) : step.status === "FAILED" ? (
                    <AlertCircle className="size-3.5" />
                  ) : (
                    idx + 1
                  )}
                </div>
                {idx < steps.length - 1 && (
                  <div className={cn("h-0.5 flex-1 transition-all", stepLineStyle[step.status])} />
                )}
              </div>
              {/* Label */}
              <p
                className={cn(
                  "mt-1.5 text-center text-[9px] leading-tight px-0.5",
                  isFuture ? "text-muted-foreground/50" : "text-muted-foreground",
                  isActive && "text-primary font-semibold",
                )}
              >
                {step.name}
              </p>
              {/* Dept */}
              <p className="text-[8px] text-muted-foreground/60 text-center">{step.departmentId}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WorkflowCard({ workflow, applicationId, citizenName, serviceName }: {
  workflow: Workflow;
  applicationId: string;
  citizenName: string;
  serviceName: string;
}) {
  const activeStep = workflow.steps[workflow.currentStepIndex];
  const completedCount = workflow.steps.filter((s) => s.status === "COMPLETED").length;
  const isStuck = activeStep?.status === "IN_PROGRESS" && completedCount === workflow.currentStepIndex;
  const hasFailed = workflow.steps.some((s) => s.status === "FAILED");

  return (
    <Card className={cn(
      "transition-all hover:shadow-md",
      hasFailed && "border-destructive/40 bg-destructive/5",
      isStuck && !hasFailed && "border-amber-300/50",
    )}>
      <CardHeader className="pb-3 pt-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-mono text-[11px] text-muted-foreground">{applicationId}</span>
              {hasFailed && (
                <Badge variant="destructive" className="text-[9px] px-1.5 py-0">Failed Step</Badge>
              )}
              {isStuck && !hasFailed && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-1.5 py-0 text-[9px] font-semibold text-amber-700">
                  <Clock className="size-2.5" /> Awaiting Action
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-foreground truncate">{serviceName}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Citizen: <span className="font-medium text-foreground">{citizenName}</span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[10px] text-muted-foreground">Current</p>
            <p className="text-xs font-semibold text-foreground">{activeStep?.name ?? "—"}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {completedCount} / {workflow.steps.length} steps
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pb-4">
        <WorkflowTimeline steps={workflow.steps} currentStepIndex={workflow.currentStepIndex} />

        {/* Active Step Detail */}
        {activeStep && (
          <div className={cn(
            "rounded-lg border p-3 text-xs space-y-1",
            activeStep.status === "FAILED" ? "border-destructive/30 bg-destructive/5" : "border-primary/20 bg-primary/5",
          )}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Zap className="size-3 text-primary" />
                <span className="font-semibold">{activeStep.name}</span>
                <StatusBadge status={activeStep.status} showDot={false} />
              </div>
              <span className="text-[10px] text-muted-foreground">{activeStep.departmentId}</span>
            </div>
            {activeStep.remarks && (
              <p className="text-muted-foreground italic ml-4">{activeStep.remarks}</p>
            )}
            {activeStep.requestId && (
              <p className="font-mono text-[10px] text-muted-foreground ml-4">Req: {activeStep.requestId}</p>
            )}
          </div>
        )}

        {/* Departments Involved */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Globe className="size-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground font-medium">Departments:</span>
          {[...new Set(workflow.steps.map((s) => s.departmentId))].map((dept) => (
            <Badge key={dept} variant="outline" className="text-[9px] px-1.5 py-0 h-4">{dept}</Badge>
          ))}
        </div>

        <Button asChild variant="outline" size="sm" className="w-full text-xs gap-1.5 h-8">
          <Link to="/citizen/track/$id" params={{ id: applicationId }}>
            <Eye className="size-3" /> View Full Timeline
            <ArrowRight className="size-3 ml-auto" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function WorkflowMonitorPage() {
  const version = useStoreVersion();
  const appsApi = useApi(() => applicationService.list(), [version]);
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "active-only">("grid");

  const apps = appsApi.data ?? [];
  const activeApps = useMemo(
    () => apps.filter((a) => ["SUBMITTED", "IN_VERIFICATION", "UNDER_REVIEW", "INFO_REQUESTED"].includes(a.status)),
    [apps]
  );

  // Fetch workflows for all active apps
  const workflowApis = activeApps.map((app) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useApi(() => workflowService.getByApplication(app.applicationId), [app.applicationId, version])
  );

  const workflowData = workflowApis
    .map((api, i) => ({ app: activeApps[i], workflow: api.data }))
    .filter((x): x is { app: typeof activeApps[0]; workflow: NonNullable<typeof x.workflow> } => !!x.workflow);

  const filteredWorkflows = useMemo(() => {
    if (!query) return workflowData;
    const q = query.toLowerCase();
    return workflowData.filter(
      (w) =>
        w.app.applicationId.toLowerCase().includes(q) ||
        w.app.citizenName.toLowerCase().includes(q) ||
        w.app.serviceName.toLowerCase().includes(q),
    );
  }, [workflowData, query]);

  const totalSteps = workflowData.flatMap((w) => w.workflow.steps);
  const completedSteps = totalSteps.filter((s) => s.status === "COMPLETED").length;
  const failedSteps = totalSteps.filter((s) => s.status === "FAILED").length;
  const inProgressSteps = totalSteps.filter((s) => s.status === "IN_PROGRESS").length;

  return (
    <AppShell role="OFFICER" title="Workflow Monitor" breadcrumb={["Officer", "Workflow Monitor"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Live Workflow Monitor"
          description="Real-time cross-department workflow tracking. Each workflow step is automatically routed to the responsible department's API endpoint."
          actions={
            <Button variant="outline" size="sm" onClick={appsApi.reload} className="gap-1.5 text-xs">
              <RefreshCcw className="size-3.5" /> Refresh
            </Button>
          }
        />

        {/* Live Stats Bar */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              label: "Active Workflows",
              value: activeApps.length,
              icon: WorkflowIcon,
              color: "text-primary",
              bg: "bg-primary/10 border-primary/20",
            },
            {
              label: "Steps Completed",
              value: completedSteps,
              icon: CheckCircle2,
              color: "text-emerald-600",
              bg: "bg-emerald-50 border-emerald-200",
            },
            {
              label: "In Progress",
              value: inProgressSteps,
              icon: Activity,
              color: "text-amber-600",
              bg: "bg-amber-50 border-amber-200",
            },
            {
              label: "Failed Steps",
              value: failedSteps,
              icon: AlertCircle,
              color: "text-destructive",
              bg: "bg-destructive/10 border-destructive/20",
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label} className={cn("border py-3", bg)}>
              <CardContent className="px-4 flex items-center gap-3">
                <div className={cn("p-2 rounded-lg bg-background/60", color)}>
                  <Icon className="size-4" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
                  <p className={cn("font-mono text-xl font-bold", color)}>{value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Department Flow Diagram */}
        <Card className="bg-gradient-to-br from-primary/5 to-background">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <GitBranch className="size-4 text-primary" />
              Cross-Department Data Flow (Live)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-center gap-2 py-2">
              {[
                { id: "CITIZEN", label: "Citizen Portal", icon: Users, color: "bg-blue-100 border-blue-300 text-blue-700" },
                { id: "arrow1", label: null, icon: ChevronRight, color: "text-muted-foreground" },
                { id: "GATEWAY", label: "API Gateway", icon: Layers, color: "bg-purple-100 border-purple-300 text-purple-700" },
                { id: "arrow2", label: null, icon: ChevronRight, color: "text-muted-foreground" },
                { id: "DEP-REV", label: "Revenue", icon: ShieldCheck, color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
                { id: "DEP-EDU", label: "Education", icon: ShieldCheck, color: "bg-amber-100 border-amber-300 text-amber-700" },
                { id: "DEP-HLT", label: "Health", icon: ShieldCheck, color: "bg-rose-100 border-rose-300 text-rose-700" },
              ].map((node) =>
                !node.label ? (
                  <node.icon key={node.id} className={cn("size-5", node.color)} />
                ) : (
                  <div
                    key={node.id}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold",
                      node.color,
                    )}
                  >
                    <node.icon className="size-3.5" />
                    {node.label}
                  </div>
                )
              )}
            </div>
            <p className="text-center text-[10px] text-muted-foreground mt-1">
              Consent-based data sharing — no raw data stored by the gateway
            </p>
          </CardContent>
        </Card>

        {/* Search + Filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by citizen, application, or service…"
              className="pl-9 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="size-3.5 text-muted-foreground" />
            <Button
              size="sm"
              variant={viewMode === "grid" ? "default" : "outline"}
              onClick={() => setViewMode("grid")}
              className="h-8 text-xs"
            >
              All Workflows
            </Button>
            <Button
              size="sm"
              variant={viewMode === "active-only" ? "default" : "outline"}
              onClick={() => setViewMode("active-only")}
              className="h-8 text-xs"
            >
              <TrendingUp className="size-3 mr-1" /> Bottlenecks
            </Button>
          </div>
        </div>

        {/* Loading */}
        {appsApi.loading && <LoadingState rows={3} />}
        {appsApi.error && <ErrorState error={appsApi.error} onRetry={appsApi.reload} />}

        {/* Empty State */}
        {!appsApi.loading && filteredWorkflows.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
            <WorkflowIcon className="size-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No active workflows found</p>
            <p className="text-xs text-muted-foreground mt-1">Active workflows appear here once applications are submitted</p>
          </div>
        )}

        {/* Workflow Cards Grid */}
        {!appsApi.loading && filteredWorkflows.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredWorkflows
              .filter((w) => {
                if (viewMode === "active-only") {
                  return w.workflow.steps.some(
                    (s) => s.status === "FAILED" || s.status === "IN_PROGRESS",
                  );
                }
                return true;
              })
              .map(({ app, workflow }) => (
                <WorkflowCard
                  key={workflow.workflowId}
                  workflow={workflow}
                  applicationId={app.applicationId}
                  citizenName={app.citizenName}
                  serviceName={app.serviceName}
                />
              ))}
          </div>
        )}

        {/* Info Footer */}
        <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-xs text-muted-foreground">
          <Info className="size-4 text-primary shrink-0" />
          <span>
            Workflows are automatically advanced when inter-department verifications complete. Officers are only required to act at the <strong className="text-foreground">Officer Review</strong> stage.
          </span>
        </div>
      </div>
    </AppShell>
  );
}
