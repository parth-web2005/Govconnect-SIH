import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Clock, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { consentService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/citizen/consent")({
  head: () => ({
    meta: [
      { title: "Consent Center — GovConnect" },
      {
        name: "description",
        content: "Control which departments can access your verified identity and certificate facts.",
      },
    ],
  }),
  component: ConsentCenterPage,
});

function ConsentCenterPage() {
  const version = useStoreVersion();
  const consentsApi = useApi(() => consentService.list(), [version]);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const consents = consentsApi.data ?? [];

  const handleDecision = async (id: string, action: "approve" | "deny" | "revoke") => {
    setProcessingId(id);
    try {
      if (action === "approve") await consentService.approve(id);
      else if (action === "deny") await consentService.deny(id);
      else await consentService.revoke(id);

      toast.success(`Consent ${action}d successfully.`);
      consentsApi.reload();
    } catch {
      toast.error(`Failed to ${action} consent.`);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <AppShell role="CITIZEN" title="Consent Center" breadcrumb={["Citizen", "Consent"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Consent Center"
          description="GovConnect enforces purpose-bound, time-limited data sharing under the Digital Personal Data Protection (DPDP) Act. No department can access your data without your consent."
        />

        {consentsApi.loading && <LoadingState rows={3} />}
        {consentsApi.error && <ErrorState error={consentsApi.error} onRetry={consentsApi.reload} />}

        {!consentsApi.loading && consents.length === 0 && (
          <EmptyState
            title="No Active Consent Requests"
            description="You have no pending or active data sharing consent requests at this time."
          />
        )}

        <div className="space-y-4">
          {consents.map((consent) => {
            const isPending = consent.status === "PENDING";
            const isGranted = consent.status === "GRANTED";

            return (
              <Card key={consent.consentId} className={isPending ? "border-amber-500/50" : undefined}>
                <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">{consent.consentId}</span>
                      <StatusBadge status={consent.status} />
                    </div>
                    <CardTitle className="mt-1 text-base font-bold text-foreground">
                      {consent.purpose}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Requesting: <span className="font-semibold text-foreground">{consent.requestingDepartmentId}</span> ·
                      Providing: <span className="font-semibold text-foreground">{consent.providingDepartmentId}</span>
                    </p>
                  </div>

                  {isPending && (
                    <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-600">
                      <Clock className="mr-1 size-3" /> Action Required
                    </Badge>
                  )}
                </CardHeader>

                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Data facts requested:</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {consent.dataRequested.map((item) => (
                        <div
                          key={item.key}
                          className="rounded border bg-muted/40 px-2.5 py-1 text-xs"
                        >
                          <span className="font-medium text-foreground">{item.label}</span>
                          {item.minimised && (
                            <span className="ml-1 text-[10px] text-muted-foreground italic">
                              ({item.minimised})
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                    <div>
                      <span>Created: {formatDate(consent.createdAt)}</span>
                      {consent.expiresAt && <span className="ml-3">Expires: {formatDate(consent.expiresAt)}</span>}
                    </div>

                    <div className="flex items-center gap-2">
                      {isPending && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={processingId === consent.consentId}
                            onClick={() => handleDecision(consent.consentId, "deny")}
                            className="text-xs text-destructive hover:bg-destructive/10"
                          >
                            <XCircle className="mr-1 size-3.5" /> Deny
                          </Button>
                          <Button
                            size="sm"
                            disabled={processingId === consent.consentId}
                            onClick={() => handleDecision(consent.consentId, "approve")}
                            className="bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="mr-1 size-3.5" /> Grant Consent
                          </Button>
                        </>
                      )}

                      {isGranted && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={processingId === consent.consentId}
                          onClick={() => handleDecision(consent.consentId, "revoke")}
                          className="text-xs text-destructive hover:bg-destructive/10"
                        >
                          <ShieldAlert className="mr-1 size-3.5" /> Revoke Access
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
