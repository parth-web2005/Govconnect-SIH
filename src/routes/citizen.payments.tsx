import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Filter,
  HelpCircle,
  Landmark,
  Lock,
  Printer,
  QrCode,
  Receipt,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
import { EmptyState, LoadingState } from "@/components/common/PageStates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { GovernmentPaymentModal } from "@/components/payments/GovernmentPaymentModal";
import { paymentService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/mock/store";
import { formatDate, formatTime } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { GovernmentChallan, PaymentMode, PaymentStatus } from "@/types";

export const Route = createFileRoute("/citizen/payments")({
  head: () => ({
    meta: [
      { title: "Payments, e-Challans & Cyber Treasury Receipts — GovConnect" },
      {
        name: "description",
        content:
          "Official repository of statutory application fees, e-GRAS Cyber Treasury Challans, Bharatkosh receipts, and tax clearances verified with RBI settlement scrolls.",
      },
    ],
  }),
  component: CitizenPaymentsPage,
});

const DEMO_PAYMENT_SERVICES = [
  {
    serviceTitle: "Issue of Domicile & Residence Certificate",
    departmentName: "Revenue & Land Reforms Department",
    ministryName: "Ministry of Revenue",
    amount: 50,
    formId: "FORM-DOMICILE-01",
  },
  {
    serviceTitle: "Learner Driving Licence (MCWG + LMV) Test Fee",
    departmentName: "Transport Department",
    ministryName: "Ministry of Road Transport and Highways",
    amount: 200,
    formId: "FORM-LEARNER-DL",
  },
  {
    serviceTitle: "Central Caste / Community Certificate Processing",
    departmentName: "Social Justice & Empowerment Department",
    ministryName: "Ministry of Social Justice & Empowerment",
    amount: 65,
    formId: "FORM-CASTE-CENTRAL",
  },
  {
    serviceTitle: "Municipal Property Tax Assessment & Clearance",
    departmentName: "Urban Development & Municipal Administration",
    ministryName: "Ministry of Housing and Urban Affairs",
    amount: 300,
    formId: "FORM-MUNICIPAL-PROP",
  },
  {
    serviceTitle: "Tatkal Passport Application Processing Fee",
    departmentName: "Consular, Passport & Visa Division",
    ministryName: "Ministry of External Affairs",
    amount: 1500,
    formId: "FORM-PASSPORT-TATKAL",
  },
];

interface VerifyResultType {
  verified: boolean;
  grn?: string;
  cin?: string;
  serviceName?: string;
  amount?: number;
  rbiSettlementStatus?: string;
  treasuryBranch?: string;
  message?: string;
}

function CitizenPaymentsPage() {
  const { session } = useAuth();
  const citizenName = session?.user?.name || db.citizen?.name || "Citizen";
  const citizenId = session?.user?.citizenId || db.citizen?.citizenId || "";
  const citizenMobile = db.citizen?.phone || "+91 98765 43210";

  const version = useStoreVersion();
  const challansApi = useApi(() => paymentService.listChallans(), [version]);
  const challans = challansApi.data ?? (db.challans || []);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [modeFilter, setModeFilter] = useState<string>("ALL");
  const [selectedChallan, setSelectedChallan] = useState<GovernmentChallan | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [verifyGrnInput, setVerifyGrnInput] = useState("");
  const [verifyResult, setVerifyResult] = useState<VerifyResultType | null>(null);
  const [verifying, setVerifying] = useState(false);

  // New Payment trigger
  const [newPaymentModalOpen, setNewPaymentModalOpen] = useState(false);
  const [showGovGatewayModal, setShowGovGatewayModal] = useState(false);
  const [selectedServiceIndex, setSelectedServiceIndex] = useState(0);

  // Calculations
  const totalPaid = useMemo(() => {
    return challans
      .filter((c) => c.status === "SETTLED" || c.status === "SUCCESS")
      .reduce((sum, c) => sum + (c.amount || 0), 0);
  }, [challans]);

  const settledCount = useMemo(() => {
    return challans.filter((c) => c.status === "SETTLED" || c.status === "SUCCESS").length;
  }, [challans]);

  const filteredChallans = useMemo(() => {
    return challans.filter((c) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        c.grn.toLowerCase().includes(q) ||
        c.cin.toLowerCase().includes(q) ||
        c.serviceName.toLowerCase().includes(q) ||
        c.departmentName.toLowerCase().includes(q) ||
        c.applicationId.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "SETTLED" && (c.status === "SETTLED" || c.status === "SUCCESS")) ||
        c.status === statusFilter;

      const matchesMode = modeFilter === "ALL" || c.paymentMode === modeFilter;

      return matchesSearch && matchesStatus && matchesMode;
    });
  }, [challans, searchQuery, statusFilter, modeFilter]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleVerifyGrn = async (grnToVerify?: string) => {
    const targetGrn = grnToVerify || verifyGrnInput;
    if (!targetGrn.trim()) {
      toast.error("Please enter a valid Government Reference Number (GRN)");
      return;
    }
    setVerifying(true);
    try {
      const res = await paymentService.verifyGrn(targetGrn.trim());
      setVerifyResult(res as VerifyResultType);
      if (res.verified) {
        toast.success(`GRN ${res.grn} successfully verified with Cyber Treasury!`);
      } else {
        toast.error(`GRN ${targetGrn} not found in Central Cyber Treasury Register`);
      }
    } catch (e) {
      console.error(e);
      toast.error("Treasury Gateway verification timeout. Please retry.");
    } finally {
      setVerifying(false);
    }
  };

  const handleExportStatement = () => {
    if (challans.length === 0) {
      toast.error("No transactions to export");
      return;
    }
    const headers = [
      "Challan ID",
      "GRN",
      "CIN",
      "Application ID",
      "Service Name",
      "Department",
      "Amount (INR)",
      "Payment Mode",
      "Bank Ref No",
      "Date",
      "Status",
      "Head of Account",
    ];
    const rows = challans.map((c) => [
      c.challanId,
      c.grn,
      c.cin,
      c.applicationId,
      `"${c.serviceName.replace(/"/g, '""')}"`,
      `"${c.departmentName.replace(/"/g, '""')}"`,
      c.amount,
      c.paymentMode,
      c.bankReferenceNumber,
      c.paymentDate,
      c.status,
      `"${c.headOfAccount.replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `GovConnect_CyberTreasury_Statement_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Cyber Treasury Statement downloaded successfully!");
  };

  return (
    <AppShell role="CITIZEN" title="Government e-Payments & Challans">
      <div className="space-y-6">
        <SectionHeader
          eyebrow="e-GRAS & Bharatkosh Gateway"
          title="Government e-Payments & Challans"
          description="Centralized repository of statutory application fees, e-GRAS Cyber Treasury Challans, Bharatkosh receipts, and tax clearances. All transactions cryptographically verified with RBI settlement scrolls."
        />

        {/* Top Operational Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Challans Issued"
            value={challans.length}
            tone="default"
            hint="Verified statutory receipts"
          />
          <StatCard
            label="Total Fees Paid"
            value={`₹${totalPaid.toLocaleString("en-IN")}`}
            tone="success"
            hint="Zero convenience surcharge"
          />
          <StatCard
            label="Treasury Reconciliation"
            value={`${settledCount}/${challans.length}`}
            tone="info"
            hint="100% RBI Scroll Settled"
          />
          <StatCard
            label="Cyber Treasury Uptime"
            value="99.98%"
            tone="success"
            hint="e-GRAS / Bharatkosh Live"
          />
        </div>

        {/* Action & Filter Toolbar */}
        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Search & Filters */}
              <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by GRN, CIN, Service, or Department..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px] text-xs">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="SETTLED">Settled / Paid</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="FAILED">Failed</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={modeFilter} onValueChange={setModeFilter}>
                    <SelectTrigger className="w-[150px] text-xs">
                      <SelectValue placeholder="Payment Mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Modes</SelectItem>
                      <SelectItem value="UPI">BHIM UPI / QR</SelectItem>
                      <SelectItem value="NET_BANKING">Cyber Treasury NetBanking</SelectItem>
                      <SelectItem value="RUPAY_CARD">RuPay Debit Card</SelectItem>
                      <SelectItem value="BHARATKOSH">Bharatkosh Gateway</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => {
                    setVerifyResult(null);
                    setVerifyGrnInput(challans[0]?.grn || "");
                    setVerifyModalOpen(true);
                  }}
                >
                  <ShieldCheck className="size-4 text-emerald-600" />
                  Verify GRN
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={handleExportStatement}
                >
                  <Download className="size-4" />
                  Export Statement
                </Button>

                <Button
                  size="sm"
                  className="gap-1.5 bg-primary"
                  onClick={() => setNewPaymentModalOpen(true)}
                >
                  <CreditCard className="size-4" />
                  Pay Statutory Fee
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Challans List */}
        {challansApi.loading && !challans.length ? (
          <LoadingState label="Connecting to Cyber Treasury & Bharatkosh Gateway..." />
        ) : filteredChallans.length === 0 ? (
          <EmptyState
            title="No Government Challans Found"
            description={
              searchQuery || statusFilter !== "ALL" || modeFilter !== "ALL"
                ? "No challans match your active filters. Clear filters to view all receipts."
                : "You haven't initiated any statutory government payments yet. When you apply for certificates, licenses, or schemes, your payment receipts will appear here."
            }
            action={
              <Button onClick={() => setNewPaymentModalOpen(true)} className="gap-2">
                <CreditCard className="size-4" />
                Make First Payment
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredChallans.map((challan) => {
              const isSettled = challan.status === "SETTLED" || challan.status === "SUCCESS";
              return (
                <Card
                  key={challan.challanId}
                  className="group relative flex flex-col justify-between overflow-hidden border border-border/80 transition-all hover:border-primary/50 hover:shadow-md"
                >
                  {/* National Emblem Watermark Effect Bar */}
                  <div
                    className={cn(
                      "h-1.5 w-full",
                      isSettled ? "bg-emerald-500" : "bg-amber-500"
                    )}
                  />

                  <CardHeader className="space-y-2 p-5 pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {challan.ministry}
                        </span>
                        <h3 className="line-clamp-2 text-sm font-bold text-foreground">
                          {challan.serviceName}
                        </h3>
                        <p className="text-xs text-muted-foreground">{challan.departmentName}</p>
                      </div>

                      <Badge
                        variant={isSettled ? "default" : "outline"}
                        className={cn(
                          "shrink-0 text-[10px] font-bold",
                          isSettled
                            ? "bg-emerald-600 text-white"
                            : "border-amber-500 text-amber-600"
                        )}
                      >
                        {isSettled ? (
                          <>
                            <Check className="mr-1 size-3" /> SETTLED
                          </>
                        ) : (
                          "PENDING"
                        )}
                      </Badge>
                    </div>

                    {/* Amount & Date Bar */}
                    <div className="flex items-center justify-between rounded-lg bg-muted/40 p-2.5">
                      <div>
                        <span className="text-[10px] text-muted-foreground">Amount Paid</span>
                        <p className="text-lg font-black text-foreground">
                          ₹{challan.amount.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-muted-foreground">Settlement Date</span>
                        <p className="text-xs font-semibold text-foreground">
                          {formatDate(challan.paymentDate)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {formatTime(challan.paymentDate)}
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3 p-5 pt-0">
                    <Separator />

                    {/* Reference Metadata */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Govt Ref No (GRN):</span>
                        <div className="flex items-center gap-1 font-mono font-medium text-foreground">
                          <span>{challan.grn}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(challan.grn, "GRN")}
                            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                            title="Copy GRN"
                          >
                            <Copy className="size-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Payment Ref (CIN):</span>
                        <div className="flex items-center gap-1 font-mono font-medium text-foreground">
                          <span>{challan.cin}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(challan.cin, "CIN")}
                            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                            title="Copy CIN"
                          >
                            <Copy className="size-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Payment Mode:</span>
                        <Badge variant="outline" className="text-[10px]">
                          {challan.paymentMode.replace(/_/g, " ")}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">Head of Account:</span>
                        <span className="max-w-[170px] truncate text-right font-mono text-muted-foreground" title={challan.headOfAccount}>
                          {challan.headOfAccount}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-2">
                      <Button
                        variant="default"
                        size="sm"
                        className="flex-1 gap-1.5 bg-primary text-xs"
                        onClick={() => setSelectedChallan(challan)}
                      >
                        <Receipt className="size-3.5" />
                        View Payment Receipt
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 text-xs"
                        onClick={() => {
                          setVerifyGrnInput(challan.grn);
                          setVerifyModalOpen(true);
                          handleVerifyGrn(challan.grn);
                        }}
                        title="Verify against RBI Settlement register"
                      >
                        <ShieldCheck className="size-3.5 text-emerald-600" />
                        Verify
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Bharatkosh / Cyber Treasury Official Payment Receipt Modal */}
        <Dialog open={Boolean(selectedChallan)} onOpenChange={(open) => !open && setSelectedChallan(null)}>
          <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader className="border-b pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-base font-bold text-foreground">
                    Official Cyber Treasury Payment Receipt
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    Govt. of India / State Cyber Treasury · Form GAR-7 / MTR-6
                  </DialogDescription>
                </div>
                <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-600 font-mono text-xs">
                  <Check className="mr-1 size-3" /> VERIFIED
                </Badge>
              </div>
            </DialogHeader>

            {selectedChallan && (
              <div id="official-challan-print" className="space-y-4 pt-2">
                {/* Official Emblems & Header */}
                <div className="rounded-lg border-2 border-primary/20 bg-muted/20 p-4 text-center space-y-1">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Landmark className="size-6" />
                  </div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    Government Cyber Treasury & Bharatkosh Portal
                  </h2>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedChallan.ministry} · {selectedChallan.departmentName}
                  </p>
                  <p className="text-[11px] text-muted-foreground font-mono">
                    Treasury Office: {selectedChallan.treasuryCode} · DDO: {selectedChallan.ddoCode}
                  </p>
                </div>

                {/* Key Transaction Identifiers */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-md border bg-card p-3 text-xs">
                  <div>
                    <span className="text-[10px] text-muted-foreground">Govt Ref No (GRN)</span>
                    <p className="font-mono font-bold text-foreground">{selectedChallan.grn}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground">Payment Ref (CIN)</span>
                    <p className="font-mono font-bold text-foreground">{selectedChallan.cin}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground">Payment Date</span>
                    <p className="font-medium text-foreground">{formatDate(selectedChallan.paymentDate)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground">Payment Mode</span>
                    <p className="font-medium text-foreground">{selectedChallan.paymentMode}</p>
                  </div>
                </div>

                {/* Remitter & Accounting Particulars */}
                <div className="rounded-md border p-3 text-xs space-y-2">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Remitter Details
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <span className="text-muted-foreground text-[10px]">Citizen Name:</span>
                      <p className="font-semibold text-foreground">{selectedChallan.citizenName}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px]">Citizen ID:</span>
                      <p className="font-mono text-foreground">{selectedChallan.citizenId}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px]">Application ID:</span>
                      <p className="font-mono text-foreground">{selectedChallan.applicationId}</p>
                    </div>
                  </div>
                </div>

                {/* Account Heads & Fee Breakdown */}
                <div className="rounded-md border overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/50 border-b">
                      <tr>
                        <th className="p-2.5 font-semibold text-muted-foreground">Head of Account</th>
                        <th className="p-2.5 font-semibold text-muted-foreground">Description</th>
                        <th className="p-2.5 font-semibold text-right text-muted-foreground">Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      <tr>
                        <td className="p-2.5 font-mono text-[11px] text-foreground">{selectedChallan.headOfAccount}</td>
                        <td className="p-2.5 text-foreground">{selectedChallan.serviceName}</td>
                        <td className="p-2.5 text-right font-medium text-foreground">₹{selectedChallan.amount.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-mono text-[11px] text-muted-foreground">0000 - CONVENIENCE</td>
                        <td className="p-2.5 text-muted-foreground">Government Portal Surcharge (Waived under Digital India)</td>
                        <td className="p-2.5 text-right font-medium text-emerald-600">₹0.00</td>
                      </tr>
                    </tbody>
                    <tfoot className="bg-muted/30 border-t font-bold">
                      <tr>
                        <td colSpan={2} className="p-2.5 text-foreground">Total Statutory Amount Paid</td>
                        <td className="p-2.5 text-right text-foreground font-mono text-sm">
                          ₹{selectedChallan.amount.toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Digital Verification & Stamp */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-md border border-emerald-500/30 bg-emerald-50/20 dark:bg-emerald-950/10 p-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="size-8 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold text-foreground">Reserve Bank of India (RBI) Scroll Reconciled</p>
                      <p className="text-[10px] text-muted-foreground font-mono truncate max-w-sm">
                        Bank Ref: {selectedChallan.bankReferenceNumber} · {selectedChallan.digitalSignature}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <QrCode className="size-10 text-foreground shrink-0" />
                    <span className="text-[9px] text-muted-foreground">NIC Digital Seal</span>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex justify-between pt-2">
                  <Button variant="outline" size="sm" onClick={() => setSelectedChallan(null)}>
                    Close
                  </Button>
                  <Button
                    size="sm"
                    className="gap-2 bg-primary"
                    onClick={() => {
                      window.print();
                    }}
                  >
                    <Printer className="size-4" />
                    Print Official Receipt
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Real-time GRN Verification Modal */}
        <Dialog open={verifyModalOpen} onOpenChange={setVerifyModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold">
                <ShieldCheck className="size-5 text-emerald-600" />
                Cyber Treasury Real-time GRN Verification
              </DialogTitle>
              <DialogDescription className="text-xs">
                Verify any Government Reference Number (GRN) directly against the Central Cyber Treasury Register & RBI scroll logs.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter GRN (e.g. GRN-MH-2024-8192348)"
                  value={verifyGrnInput}
                  onChange={(e) => setVerifyGrnInput(e.target.value)}
                  className="font-mono text-xs"
                />
                <Button
                  onClick={() => handleVerifyGrn()}
                  disabled={verifying}
                  className="gap-1.5 shrink-0 bg-primary"
                >
                  {verifying ? <RotateCcw className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                  Verify
                </Button>
              </div>

              {verifyResult && (
                <div
                  className={cn(
                    "rounded-lg border p-4 space-y-3",
                    verifyResult.verified
                      ? "border-emerald-500/40 bg-emerald-50/20 dark:bg-emerald-950/20"
                      : "border-red-500/40 bg-red-50/20 dark:bg-red-950/20"
                  )}
                >
                  <div className="flex items-center gap-2">
                    {verifyResult.verified ? (
                      <CheckCircle2 className="size-5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="size-5 text-red-600" />
                    )}
                    <span className="font-bold text-sm text-foreground">
                      {verifyResult.verified
                        ? "Valid & Settled with Cyber Treasury"
                        : "Invalid or Unregistered Challan"}
                    </span>
                  </div>

                  {verifyResult.verified ? (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground text-[10px]">GRN:</span>
                        <p className="font-mono font-bold text-foreground">{String(verifyResult.grn)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px]">CIN:</span>
                        <p className="font-mono font-bold text-foreground">{String(verifyResult.cin)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px]">Service:</span>
                        <p className="font-semibold text-foreground truncate">{String(verifyResult.serviceName)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px]">Amount Settled:</span>
                        <p className="font-bold text-emerald-600 font-mono">₹{String(verifyResult.amount)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px]">RBI Scroll Status:</span>
                        <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/40">
                          {String(verifyResult.rbiSettlementStatus)}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-[10px]">Treasury Node:</span>
                        <p className="text-[11px] text-muted-foreground truncate">{String(verifyResult.treasuryBranch)}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {String(verifyResult.message || "This GRN was not found in the official treasury scroll database.")}
                    </p>
                  )}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Make Statutory Payment Modal Trigger */}
        <Dialog open={newPaymentModalOpen} onOpenChange={setNewPaymentModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold">
                <CreditCard className="size-5 text-primary" />
                Select Government Service to Pay Fee
              </DialogTitle>
              <DialogDescription className="text-xs">
                Select the government service for which you want to pay the statutory application fee or clearance charge.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">
                  Available Government Services:
                </label>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {DEMO_PAYMENT_SERVICES.map((srv, idx) => (
                    <div
                      key={srv.formId}
                      onClick={() => setSelectedServiceIndex(idx)}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
                        selectedServiceIndex === idx
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:bg-muted/40"
                      )}
                    >
                      <div className="space-y-0.5 pr-2">
                        <p className="text-xs font-bold text-foreground">{srv.serviceTitle}</p>
                        <p className="text-[10px] text-muted-foreground">{srv.departmentName}</p>
                      </div>
                      <Badge variant="outline" className="font-mono text-xs font-bold text-primary shrink-0">
                        ₹{srv.amount}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" size="sm" onClick={() => setNewPaymentModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="gap-1.5 bg-primary"
                  onClick={() => {
                    setNewPaymentModalOpen(false);
                    // Open the official gateway modal
                    const currentSrv = DEMO_PAYMENT_SERVICES[selectedServiceIndex];
                    if (currentSrv) {
                      setShowGovGatewayModal(true);
                    }
                  }}
                >
                  <ArrowRight className="size-4" />
                  Proceed to Cyber Treasury Gateway
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Bharatkosh / Cyber Treasury Gateway Modal */}
        {DEMO_PAYMENT_SERVICES[selectedServiceIndex] && (
          <GovernmentPaymentModal
            open={showGovGatewayModal}
            onOpenChange={setShowGovGatewayModal}
            serviceTitle={DEMO_PAYMENT_SERVICES[selectedServiceIndex].serviceTitle}
            departmentName={DEMO_PAYMENT_SERVICES[selectedServiceIndex].departmentName}
            ministryName={DEMO_PAYMENT_SERVICES[selectedServiceIndex].ministryName}
            amount={DEMO_PAYMENT_SERVICES[selectedServiceIndex].amount}
            citizenName={citizenName}
            citizenId={citizenId}
            citizenMobile={citizenMobile}
            applicationId={`APP-${Date.now().toString().slice(-6)}`}
            formId={DEMO_PAYMENT_SERVICES[selectedServiceIndex].formId}
            onPaymentSuccess={(challan) => {
              setShowGovGatewayModal(false);
              setSelectedChallan(challan);
              toast.success(`Challan GRN ${challan.grn} paid and settled successfully!`);
            }}
          />
        )}
      </div>
    </AppShell>
  );
}
