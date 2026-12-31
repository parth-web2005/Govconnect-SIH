import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Check, CreditCard, ShieldCheck } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { applicationService, citizenService, serviceCatalog } from "@/services";
import { useApi } from "@/hooks/usePlatform";
import { useAuth } from "@/context/AuthContext";
import { isApiError } from "@/services/api";
import { GovernmentPaymentModal } from "@/components/payments/GovernmentPaymentModal";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/citizen/apply")({
  validateSearch: (search: Record<string, unknown>) => ({
    serviceId: typeof search["serviceId"] === "string" ? search["serviceId"] : "",
  }),
  head: () => ({
    meta: [
      { title: "New Application — GovConnect" },
      { name: "description", content: "Apply for a government service with verified information reused automatically." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "New Application — GovConnect" },
      { property: "og:description", content: "A guided application that reuses already-verified citizen data." },
    ],
  }),
  component: ApplyPage,
});

const STEPS = [
  "Service Selection",
  "Citizen Information",
  "Required Data",
  "Document Verification",
  "Consent",
  "Review",
  "Submit",
];

function ApplyPage() {
  const { serviceId: initialServiceId } = Route.useSearch();
  const { session } = useAuth();
  const citizenId = session?.user?.citizenId || "CIT-10492";
  const citizen = useApi(() => citizenService.getById(citizenId), [citizenId]);

  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [reuse, setReuse] = useState<string[]>([]);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingAppId, setPendingAppId] = useState(() => `APP-IN-${Math.floor(100000 + Math.random() * 900000)}`);
  const [error, setError] = useState<string | null>(null);

  const service = services.data?.find((s) => s.serviceId === serviceId);
  const verified = useMemo(
    () => (citizen.data?.attributes ?? []).filter((a) => a.verificationStatus === "VERIFIED"),
    [citizen.data],
  );

  const canContinue =
    (step === 0 && Boolean(service)) ||
    (step > 0 && step < 4) ||
    (step === 4 && consentAccepted) ||
    step === 5;

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const created = await applicationService.create({ serviceId, reusedAttributeIds: reuse });
      toast.success(`Application ${created.applicationId} submitted.`);
      navigate({ to: "/citizen/track/$id", params: { id: created.applicationId } });
    } catch (err) {
      setError(isApiError(err) ? err.message : "Submission failed.");
      setSubmitting(false);
    }
  }

  return (
    <AppShell role="CITIZEN" title="New Application" breadcrumb={["Citizen", "Apply"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Smart Application"
          description="The platform checks what is already verified before it asks you for anything."
        />

        {/* Progress indicator */}
        <Card>
          <CardContent className="space-y-3">
            <Progress value={((step + 1) / STEPS.length) * 100} className="h-2" />
            <ol className="grid gap-2 text-xs sm:grid-cols-4 lg:grid-cols-7">
              {STEPS.map((label, i) => (
                <li
                  key={label}
                  aria-current={i === step ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md border px-2 py-1.5",
                    i === step && "border-accent bg-accent/10 font-semibold text-accent",
                    i < step && "text-success",
                  )}
                >
                  {i < step ? <Check className="size-3.5" aria-hidden /> : <span className="font-mono">{i + 1}</span>}
                  <span className="truncate">{label}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {services.loading && <LoadingState rows={3} />}
        {services.error && <ErrorState error={services.error} onRetry={services.reload} />}
        {error && <ErrorState error={{ status: 500, message: error }} onRetry={submit} />}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Step {step + 1} — {STEPS[step]}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 0 && (
              <div className="grid gap-3 md:grid-cols-2">
                {(services.data ?? []).map((s) => (
                  <button
                    key={s.serviceId}
                    type="button"
                    onClick={() => setServiceId(s.serviceId)}
                    aria-pressed={serviceId === s.serviceId}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-colors hover:bg-secondary",
                      serviceId === s.serviceId && "border-accent bg-accent/5",
                    )}
                  >
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{s.description}</p>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && citizen.data && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Pre-filled from your unified profile. Nothing needs to be re-typed.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ReadOnly label="Citizen ID" value={citizen.data.citizenId} />
                  <ReadOnly label="Name" value={citizen.data.name} />
                  <ReadOnly label="Date of birth" value={citizen.data.dateOfBirth} />
                  <ReadOnly label="Mobile" value={citizen.data.mobile} />
                  <ReadOnly label="Address" value={citizen.data.address} />
                  <ReadOnly label="District" value={citizen.data.district} />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {service?.name} requires: {service?.requiredInformation.join(", ")}.
                </p>
                <div className="rounded-lg border border-success/30 bg-success/5 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-success">
                    <BadgeCheck className="size-4" aria-hidden /> Verified information found
                  </p>
                  <ul className="mt-3 space-y-2">
                    {verified.map((a) => (
                      <li key={a.attributeId} className="flex items-start gap-3 rounded-md border bg-card p-3">
                        <Checkbox
                          id={a.attributeId}
                          checked={reuse.includes(a.attributeId)}
                          onCheckedChange={(checked) =>
                            setReuse((prev) =>
                              checked ? [...prev, a.attributeId] : prev.filter((x) => x !== a.attributeId),
                            )
                          }
                        />
                        <Label htmlFor={a.attributeId} className="flex-1 cursor-pointer font-normal">
                          <span className="block text-sm font-medium">{a.label}</span>
                          <span className="block text-xs text-muted-foreground">{a.value}</span>
                        </Label>
                        <StatusBadge status="VERIFIED" />
                      </li>
                    ))}
                  </ul>
                  <Button
                    type="button"
                    size="sm"
                    className="mt-3"
                    onClick={() => setReuse(verified.map((a) => a.attributeId))}
                  >
                    Use Verified Information
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {reuse.length} verified item(s) will be fetched from the source department — no
                  upload needed. Upload a document only if something is missing.
                </p>
                <div>
                  <Label htmlFor="doc">Optional supporting document</Label>
                  <Input id="doc" type="file" className="mt-1.5" />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="rounded-lg border p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <ShieldCheck className="size-4 text-accent" aria-hidden /> Data sharing consent
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {service?.name} needs to verify facts owned by another department. Only the
                    required information will be shared — for income, only whether you fall below
                    the eligibility threshold, not the exact amount.
                  </p>
                  <ul className="mt-3 space-y-1 text-sm">
                    {service?.requiredInformation.map((r) => (
                      <li key={r}>✓ {r}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent"
                    checked={consentAccepted}
                    onCheckedChange={(c) => setConsentAccepted(Boolean(c))}
                  />
                  <Label htmlFor="consent" className="cursor-pointer font-normal">
                    I allow GovConnect to request the listed information from the owning
                    department for this application. I can revoke this at any time.
                  </Label>
                </div>
              </div>
            )}

            {step === 5 && (
              <dl className="grid gap-3 sm:grid-cols-2">
                <ReadOnly label="Service" value={service?.name ?? "—"} />
                <ReadOnly label="Department" value={service?.departmentId ?? "—"} />
                <ReadOnly label="Reused verified items" value={String(reuse.length)} />
                <ReadOnly label="Consent" value={consentAccepted ? "Granted for this application" : "Not granted"} />
                <ReadOnly label="Processing time" value={`~${service?.processingTimeDays ?? 0} days`} />
              </dl>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Submitting starts the cross-department workflow. Complete statutory e-GRAS Cyber Treasury payment to dispatch your verified dossier to respective department officers.
                </p>
                <div className="rounded-xl border bg-muted/30 p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Name:</span>
                    <span className="font-semibold text-foreground">{service?.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Statutory Treasury Fee:</span>
                    <span className="font-bold text-emerald-600">₹50.00</span>
                  </div>
                </div>
                <Button
                  onClick={() => {
                    setPendingAppId(`APP-IN-${Math.floor(100000 + Math.random() * 900000)}`);
                    setShowPaymentModal(true);
                  }}
                  disabled={submitting}
                  size="lg"
                  className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  <CreditCard className="size-4" /> Proceed to Payment (₹50.00) & Submit
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
          {step < 6 && (
            <Button disabled={!canContinue} onClick={() => setStep((s) => s + 1)}>
              Continue
            </Button>
          )}
        </div>

        <GovernmentPaymentModal
          open={showPaymentModal}
          onOpenChange={setShowPaymentModal}
          serviceTitle={service?.name || "Government Service Application"}
          departmentName={service?.departmentId || "General Administration"}
          ministryName="Government of India"
          amount={50}
          citizenName={citizen.data?.name || session?.user?.name || "Citizen"}
          citizenId={citizenId}
          citizenMobile={citizen.data?.mobile || session?.user?.mobile || "+91 98765 43210"}
          applicationId={pendingAppId}
          onPaymentSuccess={() => {
            setShowPaymentModal(false);
            submit();
          }}
        />
      </div>
    </AppShell>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-muted/40 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  );
}
