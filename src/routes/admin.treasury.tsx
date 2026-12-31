import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Landmark,
  Receipt,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Download,
  Search,
  Filter,
  RefreshCcw,
  ShieldCheck,
  Building,
  CreditCard,
  QrCode,
  FileSpreadsheet,
  FileCheck2,
  Calendar,
  Layers,
  Banknote,
  DollarSign,
  PieChart,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
import { paymentService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { db, pushActivity, pushAudit } from "@/mock/store";
import { formatDate, formatTime } from "@/utils/format";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { GovernmentChallan, TreasurySettlementBatch } from "@/types";

export const Route = createFileRoute("/admin/treasury")({
  head: () => ({
    meta: [{ title: "National Cyber Treasury & Reconciliation — Admin Console | GovConnect" }],
  }),
  component: AdminTreasuryPage,
});

function AdminTreasuryPage() {
  const version = useStoreVersion();
  const challansApi = useApi(() => paymentService.listChallans(), [version]);
  const batchesApi = useApi(() => paymentService.listTreasuryBatches(), [version]);

  const challans = challansApi.data ?? (db.challans || []);
  const batches = batchesApi.data ?? (db.treasuryBatches || []);

  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"BATCHES" | "CHALLANS">("BATCHES");
  const [selectedBatch, setSelectedBatch] = useState<TreasurySettlementBatch | null>(null);
  const [selectedChallan, setSelectedChallan] = useState<GovernmentChallan | null>(null);
  const [reconciling, setReconciling] = useState(false);

  // Financial aggregates
  const totalRevenueCollected = useMemo(() => {
    const fromBatches = batches.reduce((acc, b) => acc + (b.grossAmount || 0), 0);
    const fromLiveChallans = challans
      .filter((c) => c.status === "SETTLED" || c.status === "SUCCESS")
      .reduce((acc, c) => acc + (c.amount || 0), 0);
    return fromBatches + fromLiveChallans;
  }, [batches, challans]);

  const totalChallansProcessed = useMemo(() => {
    const fromBatches = batches.reduce((acc, b) => acc + (b.totalChallans || 0), 0);
    return fromBatches + challans.length;
  }, [batches, challans]);

  const settledBatchesCount = useMemo(() => {
    return batches.filter((b) => b.settlementStatus === "SETTLED" || b.settlementStatus === "RECONCILED").length;
  }, [batches]);

  // Department-wise distribution
  const departmentRevenue = useMemo(() => {
    const map: Record<string, { name: string; amount: number; count: number }> = {};
    batches.forEach((b) => {
      const existing = map[b.departmentId] ?? { name: b.departmentName, amount: 0, count: 0 };
      map[b.departmentId] = {
        name: b.departmentName,
        amount: existing.amount + b.grossAmount,
        count: existing.count + b.totalChallans,
      };
    });
    challans.forEach((c) => {
      const existing = map[c.departmentId] ?? { name: c.departmentName, amount: 0, count: 0 };
      map[c.departmentId] = {
        name: c.departmentName,
        amount: existing.amount + c.amount,
        count: existing.count + 1,
      };
    });
    return Object.entries(map).map(([deptId, data]) => ({
      deptId,
      ...data,
      percent: totalRevenueCollected > 0 ? (data.amount / totalRevenueCollected) * 100 : 0,
    }));
  }, [batches, challans, totalRevenueCollected]);

  // Filtered Batches
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const q = searchQuery.toLowerCase();
      const matchQuery =
        !q ||
        b.batchId.toLowerCase().includes(q) ||
        b.departmentName.toLowerCase().includes(q) ||
        b.rbiScrollReference.toLowerCase().includes(q) ||
        b.headOfAccount.toLowerCase().includes(q);

      const matchDept = departmentFilter === "ALL" || b.departmentId === departmentFilter;
      const matchStatus = statusFilter === "ALL" || b.settlementStatus === statusFilter;

      return matchQuery && matchDept && matchStatus;
    });
  }, [batches, searchQuery, departmentFilter, statusFilter]);

  // Filtered Challans
  const filteredChallans = useMemo(() => {
    return challans.filter((c) => {
      const q = searchQuery.toLowerCase();
      const matchQuery =
        !q ||
        c.grn.toLowerCase().includes(q) ||
        c.cin.toLowerCase().includes(q) ||
        c.serviceName.toLowerCase().includes(q) ||
        c.departmentName.toLowerCase().includes(q) ||
        c.citizenName.toLowerCase().includes(q);

      const matchDept = departmentFilter === "ALL" || c.departmentId === departmentFilter;
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "SETTLED" && (c.status === "SETTLED" || c.status === "SUCCESS")) ||
        c.status === statusFilter;

      return matchQuery && matchDept && matchStatus;
    });
  }, [challans, searchQuery, departmentFilter, statusFilter]);

  // Trigger manual RBI reconciliation
  const handleTriggerReconciliation = async () => {
    setReconciling(true);
    await new Promise((r) => setTimeout(r, 1400));
    pushActivity("RBI PAD Daily Scroll Settlement run executed. 4 batches reconciled with 0 variances.", "SUCCESS");
    pushAudit({
      requestId: `AUD-TR-${Date.now().toString().slice(-5)}`,
      actor: "TREASURY_ADMIN_01",
      departmentId: "DEP-REV",
      action: "Executed RBI PAD Daily Scroll Settlement & Reconciliation",
      dataType: "RBI Scroll Audit",
      status: "SUCCESS",
    });
    setReconciling(false);
    toast.success("RBI Daily Scroll Settlement executed! All 4 ministry batches matched with 0 discrepancies.");
  };

  const handleExportCsv = () => {
    const headers = [
      "Batch ID",
      "Settlement Date",
      "Department ID",
      "Department Name",
      "Head of Account",
      "Total Challans",
      "Gross Amount (INR)",
      "Settlement Status",
      "RBI Scroll Reference",
      "Treasury Scroll No",
    ];
    const rows = batches.map((b) => [
      b.batchId,
      b.date,
      b.departmentId,
      `"${b.departmentName.replace(/"/g, '""')}"`,
      `"${b.headOfAccount.replace(/"/g, '""')}"`,
      b.totalChallans,
      b.grossAmount,
      b.settlementStatus,
      b.rbiScrollReference,
      b.treasuryScrollNumber,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `National_Treasury_Reconciliation_Batches_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Treasury Settlement Ledger exported to CSV.");
  };

  return (
    <AppShell role="ADMIN" title="National Cyber Treasury & Payment Reconciliation">
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Treasury Operations & Financial Settlement"
          title="National Cyber Treasury & Reconciliation Engine"
          description="Centralized monitoring of statutory revenue collections across all ministries, e-GRAS Cyber Treasury batches, Bharatkosh settlement gateways, and daily Reserve Bank of India (RBI) Public Accounts Department (PAD) scrolls."
        />

        {/* Top Operational Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Gross Treasury Revenue"
            value={`₹${totalRevenueCollected.toLocaleString("en-IN")}`}
            tone="success"
            hint="Consolidated Fund of India / State"
          />
          <StatCard
            label="Total Challans Processed"
            value={totalChallansProcessed.toLocaleString("en-IN")}
            tone="default"
            hint="Across all participating ministries"
          />
          <StatCard
            label="Reconciled RBI Batches"
            value={`${settledBatchesCount}/${batches.length}`}
            tone="info"
            hint="100% Zero Variance Compliance"
          />
          <StatCard
            label="Bharatkosh / e-GRAS SLA"
            value="99.98%"
            tone="success"
            hint="Zero Surcharge Mandate Active"
          />
        </div>

        {/* Visual Pipeline: Statutory e-Payment & Settlement Architecture */}
        <Card className="border-primary/20 bg-gradient-to-r from-card via-background to-muted/20">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
                  <TrendingUp className="size-5 text-primary" />
                  National Interoperable Treasury Settlement Architecture
                </CardTitle>
                <CardDescription className="text-xs">
                  Automated straight-through processing from Citizen Portal to RBI Consolidated Funds (Art. 266)
                </CardDescription>
              </div>
              <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-600 text-xs">
                <CheckCircle2 className="mr-1 size-3" /> Live Settlement Pipeline
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
              {/* Step 1 */}
              <div className="rounded-lg border bg-card p-3.5 space-y-2 relative">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-[10px] font-mono">STEP 1</Badge>
                  <CreditCard className="size-4 text-blue-500" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Citizen e-Payment</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Citizen authorizes statutory fee via UPI / RuPay / Cyber Treasury NetBanking with 0% surcharge.
                </p>
                <div className="text-[10px] font-mono text-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 p-1.5 rounded">
                  Status: Instant CIN / GRN Generated
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-lg border bg-card p-3.5 space-y-2 relative">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-[10px] font-mono">STEP 2</Badge>
                  <Building className="size-4 text-amber-500" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Agency Bank Gateway</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  SBI, PNB, Canara, BoB cyber nodes clear transaction and issue Bank Reference Number.
                </p>
                <div className="text-[10px] font-mono text-blue-600 bg-blue-50/50 dark:bg-blue-950/20 p-1.5 rounded">
                  Auth: SHA-256 HMAC Sign
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-lg border bg-card p-3.5 space-y-2 relative">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-[10px] font-mono">STEP 3</Badge>
                  <Layers className="size-4 text-purple-500" />
                </div>
                <h4 className="text-xs font-bold text-foreground">e-GRAS & Bharatkosh</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Aggregates statutory receipts by Head of Account and assigns Drawing & Disbursing Officer (DDO).
                </p>
                <div className="text-[10px] font-mono text-purple-600 bg-purple-50/50 dark:bg-purple-950/20 p-1.5 rounded">
                  Classification: MTR-6 Register
                </div>
              </div>

              {/* Step 4 */}
              <div className="rounded-lg border bg-card p-3.5 space-y-2 relative">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-[10px] font-mono">STEP 4</Badge>
                  <Landmark className="size-4 text-emerald-600" />
                </div>
                <h4 className="text-xs font-bold text-foreground">RBI PAD Daily Scroll</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Reserve Bank of India Public Accounts Department reconciles agency bank scrolls with treasury daybooks.
                </p>
                <div className="text-[10px] font-mono text-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 p-1.5 rounded">
                  Scroll: RBI-PAD-MUM Reconciled
                </div>
              </div>

              {/* Step 5 */}
              <div className="rounded-lg border bg-card p-3.5 space-y-2 relative">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-[10px] font-mono">STEP 5</Badge>
                  <ShieldCheck className="size-4 text-emerald-600" />
                </div>
                <h4 className="text-xs font-bold text-foreground">Govt Consolidated Fund</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Statutory revenue booked in Article 266 accounts for public development and social welfare schemes.
                </p>
                <div className="text-[10px] font-mono text-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 p-1.5 rounded">
                  CAG Audited & Cryptographically Sealed
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ministry Revenue Breakdown & Head of Account Shares */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-foreground">
                Department Revenue Collection by Head of Account
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time collection breakdown across participating ministries and departments
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {departmentRevenue.map((dept) => (
                <div key={dept.deptId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{dept.name}</span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {dept.deptId}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">{dept.count} transactions</span>
                      <span className="font-mono font-bold text-foreground">
                        ₹{dept.amount.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[10px] font-semibold text-primary">
                        ({dept.percent.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                  <Progress value={dept.percent} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Operations & Settlement Trigger */}
          <Card className="flex flex-col justify-between">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-foreground">
                Treasury Reconciler Actions
              </CardTitle>
              <CardDescription className="text-xs">
                Execute automated settlement and download statutory audit scrolls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Settlement Cycle:</span>
                  <Badge variant="outline" className="text-[10px]">Daily T+0 End-of-Day</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Next Scheduled Run:</span>
                  <span className="font-mono font-medium text-foreground">23:59:00 IST</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Variance Threshold:</span>
                  <span className="font-mono font-bold text-emerald-600">₹0.00 (Zero Tolerance)</span>
                </div>
              </div>

              <Button
                onClick={handleTriggerReconciliation}
                disabled={reconciling}
                className="w-full gap-2 bg-primary"
              >
                {reconciling ? (
                  <RefreshCcw className="size-4 animate-spin" />
                ) : (
                  <ShieldCheck className="size-4" />
                )}
                {reconciling ? "Reconciling with RBI Scrolls..." : "Execute RBI PAD Settlement Run"}
              </Button>

              <Button
                variant="outline"
                onClick={handleExportCsv}
                className="w-full gap-2"
              >
                <Download className="size-4" />
                Export Treasury Settlement Ledger (CSV)
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Tabbed View: Settlement Batches vs Live Challans */}
        <Card>
          <CardHeader className="p-4 sm:p-5 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button
                  variant={activeTab === "BATCHES" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveTab("BATCHES")}
                  className="gap-1.5 text-xs"
                >
                  <Layers className="size-3.5" />
                  RBI Settlement Batches ({batches.length})
                </Button>
                <Button
                  variant={activeTab === "CHALLANS" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveTab("CHALLANS")}
                  className="gap-1.5 text-xs"
                >
                  <Receipt className="size-3.5" />
                  Live Citizen Challans ({challans.length})
                </Button>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-[180px] sm:w-[220px]">
                  <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search ledger..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 text-xs h-8"
                  />
                </div>

                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-[140px] text-xs h-8">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Departments</SelectItem>
                    <SelectItem value="DEP-REV">Revenue Dept</SelectItem>
                    <SelectItem value="DEP-TRN">Transport Dept</SelectItem>
                    <SelectItem value="DEP-URB">Urban Dev</SelectItem>
                    <SelectItem value="DEP-LBR">Labour & Emp</SelectItem>
                    <SelectItem value="DEP-MSME">MSME</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[120px] text-xs h-8">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="SETTLED">Settled</SelectItem>
                    <SelectItem value="RECONCILED">Reconciled</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {activeTab === "BATCHES" ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Batch ID</TableHead>
                    <TableHead className="text-xs">Date</TableHead>
                    <TableHead className="text-xs">Department & Head of Account</TableHead>
                    <TableHead className="text-xs text-right">Challans</TableHead>
                    <TableHead className="text-xs text-right">Gross Amount</TableHead>
                    <TableHead className="text-xs">RBI Scroll Ref</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBatches.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-xs text-muted-foreground">
                        No settlement batches found for active filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredBatches.map((batch) => (
                      <TableRow key={batch.batchId} className="hover:bg-muted/50">
                        <TableCell className="font-mono text-xs font-bold text-foreground">
                          {batch.batchId}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(batch.date)}
                        </TableCell>
                        <TableCell className="space-y-0.5">
                          <p className="text-xs font-semibold text-foreground">{batch.departmentName}</p>
                          <p className="font-mono text-[10px] text-muted-foreground truncate max-w-xs">
                            {batch.headOfAccount}
                          </p>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs">
                          {batch.totalChallans.toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right font-mono font-bold text-foreground text-xs">
                          ₹{batch.grossAmount.toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="font-mono text-[11px] text-muted-foreground">
                          {batch.rbiScrollReference}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={batch.settlementStatus === "SETTLED" ? "default" : "outline"}
                            className={cn(
                              "text-[10px] font-bold",
                              batch.settlementStatus === "SETTLED"
                                ? "bg-emerald-600 text-white"
                                : batch.settlementStatus === "RECONCILED"
                                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                                : "border-amber-500 text-amber-600"
                            )}
                          >
                            {batch.settlementStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-7 text-primary hover:text-primary"
                            onClick={() => setSelectedBatch(batch)}
                          >
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">GRN / CIN</TableHead>
                    <TableHead className="text-xs">Date</TableHead>
                    <TableHead className="text-xs">Service & Department</TableHead>
                    <TableHead className="text-xs">Citizen Details</TableHead>
                    <TableHead className="text-xs text-right">Fee (INR)</TableHead>
                    <TableHead className="text-xs">Mode</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs text-right">Challan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredChallans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-xs text-muted-foreground">
                        No citizen challans match your filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredChallans.map((challan) => {
                      const isSettled = challan.status === "SETTLED" || challan.status === "SUCCESS";
                      return (
                        <TableRow key={challan.challanId} className="hover:bg-muted/50">
                          <TableCell className="space-y-0.5">
                            <p className="font-mono text-xs font-bold text-foreground">{challan.grn}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">{challan.cin}</p>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDate(challan.paymentDate)}
                          </TableCell>
                          <TableCell className="space-y-0.5">
                            <p className="text-xs font-semibold text-foreground">{challan.serviceName}</p>
                            <p className="text-[10px] text-muted-foreground">{challan.departmentName}</p>
                          </TableCell>
                          <TableCell className="space-y-0.5">
                            <p className="text-xs font-medium text-foreground">{challan.citizenName}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">{challan.citizenId}</p>
                          </TableCell>
                          <TableCell className="text-right font-mono font-bold text-foreground text-xs">
                            ₹{challan.amount.toLocaleString("en-IN")}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {challan.paymentMode.replace(/_/g, " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={isSettled ? "default" : "outline"}
                              className={cn(
                                "text-[10px] font-bold",
                                isSettled ? "bg-emerald-600 text-white" : "border-amber-500 text-amber-600"
                              )}
                            >
                              {isSettled ? "SETTLED" : "PENDING"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs h-7 text-primary hover:text-primary"
                              onClick={() => setSelectedChallan(challan)}
                            >
                              Receipt
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Batch Details Modal */}
        <Dialog open={Boolean(selectedBatch)} onOpenChange={(open) => !open && setSelectedBatch(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold text-foreground">
                <Layers className="size-5 text-primary" />
                RBI Treasury Settlement Batch Breakdown
              </DialogTitle>
              <DialogDescription className="text-xs">
                Audit parameters and scroll references for batch {selectedBatch?.batchId}
              </DialogDescription>
            </DialogHeader>

            {selectedBatch && (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-3 text-xs">
                  <div>
                    <span className="text-[10px] text-muted-foreground">Batch Identifier:</span>
                    <p className="font-mono font-bold text-foreground">{selectedBatch.batchId}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground">Settlement Date:</span>
                    <p className="font-semibold text-foreground">{formatDate(selectedBatch.date)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground">Department:</span>
                    <p className="font-semibold text-foreground">{selectedBatch.departmentName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground">Gross Amount Reconciled:</span>
                    <p className="font-mono font-bold text-emerald-600">₹{selectedBatch.grossAmount.toLocaleString("en-IN")}</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between border-b pb-1.5">
                    <span className="text-muted-foreground">Head of Account:</span>
                    <span className="font-mono text-foreground">{selectedBatch.headOfAccount}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-1.5">
                    <span className="text-muted-foreground">Total e-Challans In Batch:</span>
                    <span className="font-mono font-bold text-foreground">{selectedBatch.totalChallans}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-1.5">
                    <span className="text-muted-foreground">RBI PAD Scroll Ref:</span>
                    <span className="font-mono text-foreground">{selectedBatch.rbiScrollReference}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-1.5">
                    <span className="text-muted-foreground">Treasury Scroll Number:</span>
                    <span className="font-mono text-foreground">{selectedBatch.treasuryScrollNumber}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Reconciliation Status:</span>
                    <Badge variant="outline" className="text-emerald-600 border-emerald-500/40 text-[10px] font-bold">
                      {selectedBatch.settlementStatus} — 0 Discrepancy
                    </Badge>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button variant="outline" size="sm" onClick={() => setSelectedBatch(null)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Challan Receipt Modal for Admin */}
        <Dialog open={Boolean(selectedChallan)} onOpenChange={(open) => !open && setSelectedChallan(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold text-foreground">
                <Receipt className="size-5 text-primary" />
                Cyber Treasury e-Challan Record
              </DialogTitle>
              <DialogDescription className="text-xs">
                GRN: {selectedChallan?.grn} · CIN: {selectedChallan?.cin}
              </DialogDescription>
            </DialogHeader>

            {selectedChallan && (
              <div className="space-y-3 pt-2 text-xs">
                <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Service Name:</span>
                    <span className="font-semibold text-foreground text-right">{selectedChallan.serviceName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Department:</span>
                    <span className="text-foreground">{selectedChallan.departmentName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Citizen Remitter:</span>
                    <span className="font-semibold text-foreground">{selectedChallan.citizenName} ({selectedChallan.citizenId})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid:</span>
                    <span className="font-mono font-bold text-emerald-600 text-sm">₹{selectedChallan.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Mode:</span>
                    <span className="font-medium text-foreground">{selectedChallan.paymentMode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bank Reference No:</span>
                    <span className="font-mono text-foreground">{selectedChallan.bankReferenceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Digital Signature:</span>
                    <span className="font-mono text-[10px] text-muted-foreground truncate max-w-[200px]" title={selectedChallan.digitalSignature}>
                      {selectedChallan.digitalSignature}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <Button variant="outline" size="sm" onClick={() => setSelectedChallan(null)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
