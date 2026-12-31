import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  RefreshCcw,
  ScrollText,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { auditService } from "@/services";
import { db } from "@/mock/store";
import { formatDate, formatTime } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { AuditLog } from "@/types";

export const Route = createFileRoute("/admin/audit")({
  head: () => ({
    meta: [
      { title: "Audit Log & Governance — Admin Console | GovConnect" },
      {
        name: "description",
        content: "Immutable audit trail and security compliance records for all platform actions.",
      },
    ],
  }),
  component: AdminAuditPage,
});

export function AdminAuditPage() {
  const version = useStoreVersion();
  const auditsApi = useApi(() => auditService.list(), [version]);
  const auditLogs = auditsApi.data ?? db.auditLogs;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [deptFilter, setDeptFilter] = useState<string>("ALL");

  const successCount = auditLogs.filter((a) => a.status === "SUCCESS").length;
  const deniedCount = auditLogs.filter((a) => a.status === "DENIED" || a.status === "FAILED").length;
  const uniqueDepts = [...new Set(auditLogs.map((a) => a.departmentId))];

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        log.auditId.toLowerCase().includes(q) ||
        log.requestId.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.dataType.toLowerCase().includes(q);

      const matchStatus = statusFilter === "ALL" || log.status === statusFilter;
      const matchDept = deptFilter === "ALL" || log.departmentId === deptFilter;

      return matchSearch && matchStatus && matchDept;
    });
  }, [auditLogs, searchQuery, statusFilter, deptFilter]);

  const handleExportCsv = () => {
    try {
      const headers = ["Audit ID", "Timestamp", "Request ID", "Actor", "Department", "Action", "Data Type", "Status"];
      const rows = filteredLogs.map((l) => [
        l.auditId,
        l.timestamp,
        l.requestId,
        `"${l.actor}"`,
        l.departmentId,
        `"${l.action}"`,
        l.dataType,
        l.status,
      ]);
      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `audit-trail-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Audit trail CSV generated and downloaded.");
    } catch {
      toast.error("Failed to export CSV.");
    }
  };

  return (
    <AppShell role="ADMIN" title="Audit Log & Governance" breadcrumb={["Admin", "Audit Log"]}>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Compliance & Legal Accountability"
          title="Platform Audit & Governance Trail"
          description="Tamper-evident, cryptographically indexed logs of every API call, citizen corroboration, and data transfer under CERT-In and RTI Section 4 guidelines."
          actions={
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5 text-xs">
                <Download className="size-3.5" /> Export Audit CSV
              </Button>
              <Button variant="outline" size="sm" onClick={auditsApi.reload} className="gap-1.5 text-xs">
                <RefreshCcw className="size-3.5" /> Refresh
              </Button>
            </div>
          }
        />

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Audit Events" value={auditLogs.length} icon={ScrollText} tone="default" />
          <StatCard label="Successful Operations" value={successCount} icon={CheckCircle2} tone="success" hint="Validated cryptographic signatures" />
          <StatCard label="Security Denials & Blocks" value={deniedCount} icon={ShieldAlert} tone={deniedCount > 0 ? "danger" : "default"} hint="Unauthorized access rejected" />
          <StatCard label="Audited Departments" value={uniqueDepts.length} icon={Shield} tone="info" hint="Active data producers" />
        </div>

        {/* Compliance Notice */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-900 font-semibold">
            <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
            <span>Immutable Ledger: Each entry is hashed and permanently timestamped for RTI compliance.</span>
          </div>
          <Badge variant="outline" className="bg-white border-emerald-400 text-emerald-800 text-[10px] w-fit">
            CERT-In Guideline 2024 Compliant
          </Badge>
        </div>

        {/* Filter & Search Bar */}
        <Card>
          <CardHeader className="pb-3 pt-4 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-primary" /> Audit Records ({filteredLogs.length})
              </CardTitle>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-48 sm:w-64">
                  <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Input
                    placeholder="Search ID, actor, action..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-8 pl-8 text-xs"
                  />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-8 text-xs w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Statuses</SelectItem>
                    <SelectItem value="SUCCESS">Success</SelectItem>
                    <SelectItem value="DENIED">Denied</SelectItem>
                    <SelectItem value="FAILED">Failed</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger className="h-8 text-xs w-36">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Departments</SelectItem>
                    {uniqueDepts.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs font-semibold">Audit ID</TableHead>
                  <TableHead className="text-xs font-semibold">Timestamp</TableHead>
                  <TableHead className="text-xs font-semibold">Actor</TableHead>
                  <TableHead className="text-xs font-semibold">Department</TableHead>
                  <TableHead className="text-xs font-semibold">Action & Target</TableHead>
                  <TableHead className="text-xs font-semibold">Data Scope</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-xs">
                      No audit records found matching your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => (
                    <TableRow key={log.auditId} className="text-xs hover:bg-muted/30">
                      <TableCell className="font-mono text-[11px] font-bold text-foreground">
                        {log.auditId}
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap text-[11px]">
                        {formatTime(log.timestamp)} · {formatDate(log.timestamp)}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {log.actor}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {log.departmentId}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-foreground">{log.action}</span>
                        <p className="text-[10px] font-mono text-muted-foreground truncate max-w-[200px]">
                          Ref: {log.requestId}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[10px]">
                          {log.dataType}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                            log.status === "SUCCESS"
                              ? "bg-emerald-100 text-emerald-800"
                              : log.status === "DENIED"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800",
                          )}
                        >
                          {log.status === "SUCCESS" ? (
                            <BadgeCheck className="size-3" />
                          ) : (
                            <ShieldAlert className="size-3" />
                          )}
                          {log.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
