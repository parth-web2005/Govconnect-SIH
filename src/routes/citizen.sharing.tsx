import { createFileRoute } from "@tanstack/react-router";
import { ScrollText, ShieldCheck } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { auditService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/citizen/sharing")({
  head: () => ({
    meta: [
      { title: "Data Sharing History — GovConnect" },
      {
        name: "description",
        content: "Complete audit log of all data exchanges and fact verifications.",
      },
    ],
  }),
  component: DataSharingPage,
});

function DataSharingPage() {
  const version = useStoreVersion();
  const auditApi = useApi(() => auditService.list(), [version]);
  const logs = auditApi.data ?? [];

  return (
    <AppShell role="CITIZEN" title="Data Sharing History" breadcrumb={["Citizen", "Data Sharing"]}>
      <div className="space-y-6">
        <SectionHeader
          title="Data Sharing History"
          description="Every time an authoritative department shares or verifies a fact about you, an immutable audit log is generated."
        />

        {auditApi.loading && <LoadingState rows={5} />}
        {auditApi.error && <ErrorState error={auditApi.error} onRetry={auditApi.reload} />}

        {!auditApi.loading && logs.length === 0 && (
          <EmptyState title="No Data Sharing Records" description="No data exchanges have occurred yet." />
        )}

        {!auditApi.loading && logs.length > 0 && (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Audit ID</TableHead>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Action / Purpose</TableHead>
                      <TableHead>Data Type</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow key={log.auditId}>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {log.auditId}
                        </TableCell>
                        <TableCell className="text-xs">{formatDate(log.timestamp)}</TableCell>
                        <TableCell className="text-xs font-semibold">{log.departmentId}</TableCell>
                        <TableCell className="text-xs font-medium text-foreground">{log.action}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{log.dataType}</TableCell>
                        <TableCell>
                          <StatusBadge status={log.status} />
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
