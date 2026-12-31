import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Printer,
  ShieldCheck,
  Workflow as WorkflowIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { applicationService, workflowService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/citizen/track/$id")({
  head: () => ({
    meta: [
      { title: "Track Application — GovConnect" },
      {
        name: "description",
        content: "Track cross-department verification stages and workflow progress in real time.",
      },
    ],
  }),
  component: TrackApplicationPage,
});

function TrackApplicationPage() {
  const { id } = Route.useParams();
  const version = useStoreVersion();
  const appApi = useApi(() => applicationService.getById(id), [id, version]);
  const workflowApi = useApi(() => workflowService.getByApplication(id), [id, version]);

  const app = appApi.data;
  const workflow = workflowApi.data;

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <AppShell role="CITIZEN" title={`Track ${id}`} breadcrumb={["Citizen", "Applications", id]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link to="/citizen/applications">
              <ArrowLeft className="size-4" /> Back to My Applications
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrintReceipt} className="gap-1.5">
            <Printer className="size-3.5" /> Print Acknowledgment
          </Button>
        </div>

        {appApi.loading && <LoadingState rows={4} />}
        {appApi.error && <ErrorState error={appApi.error} onRetry={appApi.reload} />}

        {app && (
          <>
            {/* Overview Header Card */}
            <Card className="border-primary/20 bg-card">
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">ID: {app.applicationId}</span>
                      <StatusBadge status={app.status} />
                    </div>
                    <CardTitle className="mt-1 text-xl font-bold">{app.serviceName}</CardTitle>
                    <p className="text-xs text-muted-foreground">Owning Department: {app.departmentId}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Submitted on</p>
                    <p className="text-sm font-semibold">{formatDate(app.createdAt)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Stage: <span className="font-medium text-foreground">{app.currentStage}</span>
                    </p>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Workflow Progress Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <WorkflowIcon className="size-4 text-primary" /> Cross-Department Workflow & Verification Stages
                </CardTitle>
              </CardHeader>
              <CardContent>
                {workflowApi.loading && <LoadingState rows={3} />}
                {workflow && (
                  <ol className="relative ml-3 border-l border-border space-y-6 pb-2">
                    {workflow.steps.map((step, idx) => {
                      const isCompleted = step.status === "COMPLETED";
                      const isInProgress = step.status === "IN_PROGRESS";
                      const isFailed = step.status === "FAILED";

                      return (
                        <li key={step.stepId} className="ml-6">
                          <span
                            className={cn(
                              "absolute -left-3 flex size-6 items-center justify-center rounded-full text-xs font-semibold ring-4 ring-background",
                              isCompleted && "bg-emerald-600 text-white",
                              isInProgress && "bg-primary text-primary-foreground animate-pulse",
                              isFailed && "bg-destructive text-destructive-foreground",
                              !isCompleted && !isInProgress && !isFailed && "bg-muted text-muted-foreground",
                            )}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="size-3.5" />
                            ) : isInProgress ? (
                              <Clock className="size-3.5" />
                            ) : (
                              idx + 1
                            )}
                          </span>

                          <div className="rounded-lg border bg-card p-3 shadow-2xs">
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <h4 className="text-sm font-semibold text-foreground">{step.name}</h4>
                              <StatusBadge status={step.status} />
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                              <span>Department: {step.departmentId}</span>
                              {step.timestamp && <span>Completed: {formatDate(step.timestamp)}</span>}
                              {step.requestId && (
                                <span className="font-mono text-[10px]">Req: {step.requestId}</span>
                              )}
                            </div>

                            {step.remarks && (
                              <p className="mt-2 rounded bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground">
                                {step.remarks}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </CardContent>
            </Card>

            {/* Reused GovLocker Documents */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileCheck2 className="size-4 text-primary" /> Verified GovLocker Documents Attached
                </CardTitle>
              </CardHeader>
              <CardContent>
                {app.documents && app.documents.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {app.documents.map((doc) => (
                      <div
                        key={doc.documentId}
                        className="flex items-center justify-between rounded-lg border bg-card p-3 text-xs"
                      >
                        <div className="space-y-0.5">
                          <p className="font-medium text-foreground">{doc.name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {doc.sourceDepartmentId || "GovLocker Verified"} · Reused without re-upload
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 text-[10px]"
                        >
                          <ShieldCheck className="mr-1 size-3" /> Reused & Verified
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Demographic and income verification facts were verified directly from source departments via API.
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
