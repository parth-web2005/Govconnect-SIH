import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  FolderLock,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { StatCard } from "@/components/common/StatCard";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { applicationService, citizenService, consentService, governmentIdService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/citizen/")({
  head: () => ({
    meta: [
      { title: "Citizen Dashboard — Sarvjan Saathi (सर्वजन साथी)" },
      {
        name: "description",
        content:
          "Track applications, manage GovLocker IDs, and auto-fill Indian Government forms from one dashboard.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Citizen Dashboard — Sarvjan Saathi" },
      {
        property: "og:description",
        content: "Your unified view of applications, GovLocker IDs, and government forms.",
      },
    ],
  }),
  component: CitizenDashboard,
});

function CitizenDashboard() {
  const version = useStoreVersion();
  const { session } = useAuth();
  const citizenId = session?.user?.citizenId || "CIT-10492";
  const citizen = useApi(() => citizenService.getById(citizenId), [citizenId, version]);
  const apps = useApi(() => applicationService.list(), [version]);
  const consents = useApi(() => consentService.list(), [version]);
  const idsApi = useApi(() => governmentIdService.list(), [version]);

  const mine = (apps.data ?? []).filter((a) => a.citizenId === citizenId);
  const count = (fn: (s: string) => boolean) => mine.filter((a) => fn(a.status)).length;
  const pendingConsents = (consents.data ?? []).filter((c) => c.status === "PENDING").length;
  const storedIds = idsApi.data ?? [];
  const verifiedIdsCount = storedIds.filter((x) => x.verificationStatus === "VERIFIED").length;

  return (
    <AppShell role="CITIZEN" title="Citizen Dashboard" breadcrumb={["Citizen", "Dashboard"]}>
      <div className="space-y-6">
        <SectionHeader
          eyebrow={
            <div className="flex items-center gap-2">
              <span>Welcome, Citizen</span>
              {session?.user?.demographicCategory && (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {session.user.demographicCategory.replace("_", " ")}
                </span>
              )}
              {session?.user?.gender && (
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {session.user.gender}
                </span>
              )}
            </div>
          }
          title={citizen.data?.name || session?.user?.name || "Citizen User"}
          description="Your sovereign citizen vault, verified government IDs, active applications, and cross-department consent tracking."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" className="gap-1.5">
                <Link to="/citizen/payments">
                  <Receipt className="size-4 text-emerald-600" /> Payments & Challans
                </Link>
              </Button>
              <Button asChild variant="outline" className="gap-1.5">
                <Link to="/citizen/locker">
                  <FolderLock className="size-4 text-primary" /> GovLocker
                </Link>
              </Button>
              <Button asChild className="gap-1.5 bg-primary">
                <Link to="/citizen/forms">
                  <Sparkles className="size-4 text-amber-300" /> ⚡ 1-Click Auto-Fill Forms
                </Link>
              </Button>
            </div>
          }
        />

        {citizen.error && <ErrorState error={citizen.error} onRetry={citizen.reload} />}

        {/* Feature Highlights: GovLocker & GovForms */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* GovLocker Widget */}
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 via-card to-background">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                  <FolderLock className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold">GovLocker (ID & Document Store)</CardTitle>
                  <p className="text-xs text-muted-foreground">DigiLocker++ Sovereign Identity Vault</p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                {verifiedIdsCount} Verified
              </span>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Your Aadhaar, PAN, Driving Licence, Income Certificate, and Domicile are verified and digitally signed.
                Use them to auto-fill government forms without re-uploading documents.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button asChild size="sm" variant="default" className="text-xs">
                  <Link to="/citizen/locker">View & Manage IDs ({storedIds.length})</Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="text-xs">
                  <Link to="/citizen/locker">
                    <Plus className="mr-1 size-3.5" /> Add New ID
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* GovForms Auto-Fill Widget */}
          <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 via-card to-background">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-amber-600 text-white shadow-xs">
                  <Sparkles className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold">Indian Government Forms Portal</CardTitle>
                  <p className="text-xs text-muted-foreground">1-Click Auto-Fill Engine</p>
                </div>
              </div>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-600">
                10+ Schemes
              </span>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Apply for PM Kisan, Ayushman Bharat, PAN Form 49A, Passport, Scholarships, and State Certificates.
                All matching demographic & income fields are populated automatically.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button asChild size="sm" className="bg-amber-600 text-xs text-white hover:bg-amber-700">
                  <Link to="/citizen/forms">
                    <Sparkles className="mr-1 size-3.5" /> Browse & Auto-Fill Forms
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="text-xs">
                  <Link to="/citizen/applications">My Applications ({mine.length})</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Identity & Consent Row */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Unified citizen identity</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Unified Citizen ID</p>
                <p className="font-mono text-lg font-semibold">{citizen.data?.citizenId ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Verification status</p>
                <div className="mt-1">
                  <StatusBadge status={citizen.data?.verificationStatus ?? "PENDING"} />
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Profile completeness</p>
                <div className="mt-2 flex items-center gap-2">
                  <Progress value={citizen.data?.profileCompleteness ?? 0} className="h-2" />
                  <span className="font-mono text-sm">{citizen.data?.profileCompleteness ?? 0}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={pendingConsents > 0 ? "border-warning/50" : undefined}>
            <CardHeader>
              <CardTitle className="text-base">Consent requests</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="font-mono text-3xl font-semibold">{pendingConsents}</p>
              <p className="text-sm text-muted-foreground">
                {pendingConsents > 0
                  ? "A department is waiting for your approval before it can verify your data."
                  : "No pending data access requests."}
              </p>
              <Button asChild variant={pendingConsents > 0 ? "default" : "outline"} size="sm">
                <Link to="/citizen/consent">Open Consent Center</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Application Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total applications" value={mine.length} icon={ClipboardList} />
          <StatCard
            label="Pending"
            value={count((s) => ["SUBMITTED", "IN_VERIFICATION", "UNDER_REVIEW", "INFO_REQUESTED"].includes(s))}
            icon={Clock}
            tone="warning"
          />
          <StatCard label="Approved" value={count((s) => s === "APPROVED")} icon={CheckCircle2} tone="success" />
          <StatCard label="Rejected" value={count((s) => s === "REJECTED")} icon={XCircle} tone="danger" />
        </div>

        {/* Recent Applications Table */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Recent applications</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/citizen/applications">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {apps.loading && <LoadingState rows={3} />}
            {apps.error && <ErrorState error={apps.error} onRetry={apps.reload} />}
            {!apps.loading && (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Application ID</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead className="hidden md:table-cell">Submitted</TableHead>
                      <TableHead className="hidden lg:table-cell">Current stage</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mine.slice(0, 5).map((a) => (
                      <TableRow key={a.applicationId}>
                        <TableCell className="font-mono text-xs font-semibold">{a.applicationId}</TableCell>
                        <TableCell className="text-sm font-medium">{a.serviceName}</TableCell>
                        <TableCell className="hidden text-sm md:table-cell">{formatDate(a.createdAt)}</TableCell>
                        <TableCell className="hidden text-sm lg:table-cell">{a.currentStage}</TableCell>
                        <TableCell>
                          <StatusBadge status={a.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link to="/citizen/track/$id" params={{ id: a.applicationId }}>
                              {a.status === "INFO_REQUESTED" ? "Continue" : "Track"}
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
