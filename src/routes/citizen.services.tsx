import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { departmentService, serviceCatalog } from "@/services";
import { useApi } from "@/hooks/usePlatform";

export const Route = createFileRoute("/citizen/services")({
  head: () => ({
    meta: [
      { title: "Service Catalogue — GovConnect Citizen Portal" },
      { name: "description", content: "Browse and apply for government services from the citizen portal." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Service Catalogue — GovConnect" },
      { property: "og:description", content: "Every connected department service in one catalogue." },
    ],
  }),
  component: CitizenServices,
});

function CitizenServices() {
  const services = useApi(() => serviceCatalog.list());
  const departments = useApi(() => departmentService.list());
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      (services.data ?? []).filter(
        (s) =>
          !query ||
          s.name.toLowerCase().includes(query.toLowerCase()) ||
          s.description.toLowerCase().includes(query.toLowerCase()),
      ),
    [services.data, query],
  );

  return (
    <AppShell role="CITIZEN" title="Service Catalogue" breadcrumb={["Citizen", "Services"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Government Services"
          description="Services are delivered by their owning department but applied for from one place."
        />

        <div className="max-w-md">
          <Label htmlFor="q">Search</Label>
          <div className="relative mt-1.5">
            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
            <Input id="q" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" placeholder="Search services" />
          </div>
        </div>

        {services.loading && <LoadingState rows={4} />}
        {services.error && <ErrorState error={services.error} onRetry={services.reload} />}
        {!services.loading && filtered.length === 0 && <EmptyState title="No services found" />}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.serviceId} className="flex h-full flex-col">
              <CardHeader className="flex-row items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-base">{s.name}</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {departments.data?.find((d) => d.departmentId === s.departmentId)?.name ?? s.departmentId}
                  </p>
                </div>
                <StatusBadge status={s.availability} />
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                <p className="text-sm text-muted-foreground">{s.description}</p>
                <p className="text-xs text-muted-foreground">
                  Required: {s.requiredInformation.join(", ")} · ~{s.processingTimeDays} days
                </p>
                <Button asChild className="mt-auto w-full">
                  <Link to="/citizen/apply" search={{ serviceId: s.serviceId }}>
                    Apply Now
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
