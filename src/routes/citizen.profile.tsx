import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { citizenService, departmentService } from "@/services";
import { useApi } from "@/hooks/usePlatform";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/utils/format";
import { ChangePasswordModal } from "@/components/common/ChangePasswordModal";
import { KeyRound, ShieldCheck, Lock, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/citizen/profile")({
  head: () => ({
    meta: [
      { title: "Unified Citizen Profile — GovConnect" },
      { name: "description", content: "One profile assembled from verified department records, with source, verification status and consent state for every field." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Unified Citizen Profile — GovConnect" },
      { property: "og:description", content: "Verified attributes with their source department and consent status." },
    ],
  }),
  component: ProfilePage,
});

const CATEGORY_LABEL: Record<string, string> = {
  IDENTITY: "Identity",
  RESIDENCE: "Residence",
  INCOME: "Income",
  EDUCATION: "Education",
  HEALTH: "Health",
  CERTIFICATE: "Certificates",
};

function ProfilePage() {
  const { session } = useAuth();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const citizenId = session?.user?.citizenId || "CIT-10492";
  const citizen = useApi(() => citizenService.getById(citizenId), [citizenId]);
  const departments = useApi(() => departmentService.list());
  const deptName = (id: string) => departments.data?.find((d) => d.departmentId === id)?.name ?? id;

  const grouped = (citizen.data?.attributes ?? []).reduce<Record<string, typeof citizen.data.attributes>>(
    (acc, attr) => {
      (acc[attr.category] ??= []).push(attr);
      return acc;
    },
    {} as Record<string, NonNullable<typeof citizen.data>["attributes"]>,
  );

  return (
    <AppShell role="CITIZEN" title="Unified Citizen Profile" breadcrumb={["Citizen", "Profile"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Unified Citizen Profile"
          description="Assembled from the departments that own each fact. Nothing here is re-typed by you — and nothing is shared without consent."
        />

        {citizen.loading && <LoadingState rows={5} />}
        {citizen.error && <ErrorState error={citizen.error} onRetry={citizen.reload} />}

        {citizen.data && (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Basic information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Unified Citizen ID" value={citizen.data.citizenId} mono />
                <Field label="Name" value={citizen.data.name} />
                <Field label="Date of birth" value={formatDate(citizen.data.dateOfBirth)} />
                <Field label="Gender" value={citizen.data.gender} />
                <Field label="Mobile" value={citizen.data.mobile} />
                <Field label="Email" value={citizen.data.email} />
                <Field
                  label="Address"
                  value={`${citizen.data.address}, ${citizen.data.district}, ${citizen.data.state} — ${citizen.data.pincode}`}
                />
              </CardContent>
            </Card>

            {/* Security & Password Management Card */}
            <Card className="border-primary/20 bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-emerald-600" />
                    <CardTitle className="text-base">Account Security & Password</CardTitle>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Manage your sovereign sign-in password and cryptographic authentication settings.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setChangePasswordOpen(true)}
                  className="gap-1.5"
                >
                  <KeyRound className="size-3.5" /> Change Password
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-3 rounded-lg border bg-muted/30 p-3 text-xs">
                  <div>
                    <span className="text-muted-foreground">Sign-In Identifier:</span>
                    <p className="font-semibold text-foreground mt-0.5 font-mono">{citizen.data.email || citizen.data.citizenId}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Encryption Standard:</span>
                    <p className="font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                      <CheckCircle2 className="size-3.5" /> SHA-256 Salted Hash
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Vault Status:</span>
                    <p className="font-medium text-foreground mt-0.5 flex items-center gap-1">
                      <Lock className="size-3.5 text-primary" /> MySQL Synced (`users`)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <ChangePasswordModal
              open={changePasswordOpen}
              onOpenChange={setChangePasswordOpen}
              identifier={citizen.data.email || citizen.data.citizenId}
              userName={citizen.data.name}
            />

            {Object.entries(grouped).map(([category, attrs]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="text-base">{CATEGORY_LABEL[category] ?? category}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-2">
                  {attrs.map((attr) => (
                    <div key={attr.attributeId} className="rounded-lg border bg-card p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{attr.label}</p>
                          <p className="truncate text-sm text-muted-foreground">{attr.value}</p>
                        </div>
                        <StatusBadge status={attr.verificationStatus} />
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <dt className="text-muted-foreground">Source department</dt>
                          <dd>{deptName(attr.sourceDepartmentId)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Last updated</dt>
                          <dd>{formatDate(attr.lastUpdated)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Consent</dt>
                          <dd>
                            <StatusBadge status={attr.consentStatus} showDot={false} />
                          </dd>
                        </div>
                        <div className="flex items-end justify-end">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={attr.verificationStatus !== "VERIFIED"}
                            onClick={() =>
                              toast.success(`${attr.label} will be reused in your next application.`)
                            }
                          >
                            Use Verified Information
                          </Button>
                        </div>
                      </dl>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>
    </AppShell>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={mono ? "font-mono text-sm" : "text-sm"}>{value}</p>
    </div>
  );
}
