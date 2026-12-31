import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/layouts/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DemoBadge } from "@/components/common/DemoBadge";
import { LoadingState, ErrorState } from "@/components/common/PageStates";
import { departmentService, serviceCatalog } from "@/services";
import { useApi } from "@/hooks/usePlatform";
import { relativeTime } from "@/utils/format";

export const Route = createFileRoute("/departments")({
  head: () => ({
    meta: [
      { title: "Connected Departments — GovConnect" },
      {
        name: "description",
        content:
          "Directory of government departments connected to the GovConnect interoperability hub, with integration status and simulated transaction volumes.",
      },
      { property: "og:title", content: "Connected Departments — GovConnect" },
      {
        property: "og:description",
        content: "Integration status, connected APIs and services for every connected department.",
      },
    ],
  }),
  component: DepartmentsPage,
});

function DepartmentsPage() {
  const departments = useApi(() => departmentService.list());
  const services = useApi(() => serviceCatalog.list());

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Connected Departments</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            Each department keeps running its own system. GovConnect wraps it with a standardised
            API contract and monitors that connection continuously.
          </p>
          <DemoBadge label="Simulated integrations — not live government APIs" />
        </header>

        {departments.loading && <LoadingState rows={5} />}
        {departments.error && <ErrorState error={departments.error} onRetry={departments.reload} />}

        <div className="grid gap-4 md:grid-cols-2">
          {departments.data?.map((d) => (
            <Card key={d.departmentId}>
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{d.name}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
                </div>
                <StatusBadge status={d.integrationStatus} />
              </CardHeader>
              <CardContent className="space-y-3">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <Item label="Connected API" value={d.apiName} mono />
                  <Item label="Endpoint" value={d.apiBaseUrl} mono />
                  <Item label="Last synchronisation" value={relativeTime(d.lastSyncAt)} />
                  <Item label="Transactions" value={d.transactionCount.toLocaleString("en-IN")} mono />
                </dl>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Services
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {d.serviceIds.map((id) => (
                      <li
                        key={id}
                        className="rounded-md border bg-muted/60 px-2 py-0.5 text-xs"
                      >
                        {services.data?.find((s) => s.serviceId === id)?.name ?? id}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

function Item({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`truncate ${mono ? "font-mono text-xs" : "text-sm"}`}>{value}</dd>
    </div>
  );
}
