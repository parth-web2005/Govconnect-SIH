import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ClipboardList, Plus, Search } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent } from "@/components/ui/card";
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
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";
import type { ApplicationStatus } from "@/types";

export const Route = createFileRoute("/citizen/applications")({
  head: () => ({
    meta: [
      { title: "My Applications — GovConnect" },
      {
        name: "description",
        content: "Track and review all your submitted government service applications.",
      },
    ],
  }),
  component: CitizenApplicationsPage,
});

function CitizenApplicationsPage() {
  const version = useStoreVersion();
  const appsApi = useApi(() => applicationService.list(), [version]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const apps = appsApi.data ?? [];

  const filtered = useMemo(() => {
    return apps.filter((app) => {
      const matchesQuery =
        !query ||
        app.applicationId.toLowerCase().includes(query.toLowerCase()) ||
        app.serviceName.toLowerCase().includes(query.toLowerCase()) ||
        app.departmentId.toLowerCase().includes(query.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" &&
          ["SUBMITTED", "IN_VERIFICATION", "UNDER_REVIEW", "INFO_REQUESTED"].includes(app.status)) ||
        app.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [apps, query, statusFilter]);

  return (
    <AppShell role="CITIZEN" title="My Applications" breadcrumb={["Citizen", "Applications"]}>
      <div className="space-y-6">
        <SectionHeader
          title="My Applications"
          description="Track the status of your applications across all connected government departments in real time."
          actions={
            <div className="flex items-center gap-2">
              <Button asChild variant="outline">
                <Link to="/citizen/forms">GovForms Portal</Link>
              </Button>
              <Button asChild>
                <Link to="/citizen/apply" className="gap-1.5">
                  <Plus className="size-4" /> New Application
                </Link>
              </Button>
            </div>
          }
        />

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by application ID or service..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "ALL", label: "All" },
              { id: "ACTIVE", label: "In Progress" },
              { id: "APPROVED", label: "Approved" },
              { id: "REJECTED", label: "Rejected" },
            ].map((tab) => (
              <Button
                key={tab.id}
                variant={statusFilter === tab.id ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(tab.id)}
                className="text-xs"
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>

        {appsApi.loading && <LoadingState rows={4} />}
        {appsApi.error && <ErrorState error={appsApi.error} onRetry={appsApi.reload} />}

        {!appsApi.loading && filtered.length === 0 && (
          <EmptyState
            title="No Applications Found"
            description={
              query
                ? `No applications matched "${query}".`
                : "You haven't submitted any applications under this filter yet."
            }
            action={
              <Button asChild size="sm">
                <Link to="/citizen/forms">Browse Government Forms</Link>
              </Button>
            }
          />
        )}

        {!appsApi.loading && filtered.length > 0 && (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Application ID</TableHead>
                      <TableHead>Government Service</TableHead>
                      <TableHead className="hidden md:table-cell">Department</TableHead>
                      <TableHead className="hidden sm:table-cell">Submitted</TableHead>
                      <TableHead>Current Stage</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((app) => (
                      <TableRow key={app.applicationId}>
                        <TableCell className="font-mono text-xs font-semibold">{app.applicationId}</TableCell>
                        <TableCell className="font-medium text-sm text-foreground">{app.serviceName}</TableCell>
                        <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                          {app.departmentId}
                        </TableCell>
                        <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                          {formatDate(app.createdAt)}
                        </TableCell>
                        <TableCell className="text-xs">{app.currentStage}</TableCell>
                        <TableCell>
                          <StatusBadge status={app.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link to="/citizen/track/$id" params={{ id: app.applicationId }}>
                              Track
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
