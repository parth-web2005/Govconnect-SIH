import { useState, useEffect } from "react";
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
  HelpCircle,
  Info,
  Landmark,
  Lock,
  Printer,
  QrCode,
  Radio,
  Receipt,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { db, pushChallan, pushActivity, pushNotification } from "@/mock/store";
import { paymentService } from "@/services";
import { formatDate, formatTime } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { GovernmentChallan, PaymentMode } from "@/types";

interface GovernmentPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceTitle: string;
  departmentName: string;
  ministryName: string;
  amount: number;
  citizenName: string;
  citizenId: string;
  citizenMobile?: string;
  applicationId: string;
  formId?: string;
  onPaymentSuccess: (challan: GovernmentChallan) => void;
}

const TREASURY_BANKS = [
  { id: "SBI", name: "State Bank of India (Cyber Treasury)", code: "SBIN" },
  { id: "PNB", name: "Punjab National Bank (e-GRAS)", code: "PUNB" },
  { id: "BOB", name: "Bank of Baroda", code: "BARB" },
  { id: "CANARA", name: "Canara Bank (Govt Receipts)", code: "CNRB" },
  { id: "HDFC", name: "HDFC Bank (Treasury Gateway)", code: "HDFC" },
  { id: "ICICI", name: "ICICI Bank e-Tax/NTRP", code: "ICIC" },
];

export function GovernmentPaymentModal({
  open,
  onOpenChange,
  serviceTitle,
  departmentName,
  ministryName,
  amount,
  citizenName,
  citizenId,
  citizenMobile = "+91 98765 43210",
  applicationId,
  formId,
  onPaymentSuccess,
}: GovernmentPaymentModalProps) {
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("UPI");
  const [selectedBank, setSelectedBank] = useState("SBI");
  const defaultVpa = citizenName
    ? `${citizenName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@okaxis`
    : "naman.jangir@okaxis";
  const [upiId, setUpiId] = useState(defaultVpa);
  const [cardNumber, setCardNumber] = useState("6072 8491 2049 8192");
  const [cardExpiry, setCardExpiry] = useState("08/28");
  const [cardCvv, setCardCvv] = useState("419");
  const [cardHolder, setCardHolder] = useState(citizenName || "Naman Jangir");
  const [isProcessing, setIsProcessing] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(297); // 04:57 matches official gateway screenshot
  const [receiptChallan, setReceiptChallan] = useState<GovernmentChallan | null>(null);

  useEffect(() => {
    if (citizenName) {
      setUpiId(`${citizenName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@okaxis`);
      setCardHolder(citizenName);
    }
  }, [citizenName]);

  // Timer countdown
  useEffect(() => {
    if (!open || receiptChallan) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 300));
    }, 1000);
    return () => clearInterval(interval);
  }, [open, receiptChallan]);

  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;

  const handleExecutePayment = async () => {
    setIsProcessing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1400));

      const grn = `GRN-${Math.floor(1000000 + Math.random() * 9000000)}`;
      const cin = `CIN-${selectedBank}-${Math.floor(100000 + Math.random() * 900000)}`;
      const challanId = `CHL-${Date.now().toString().slice(-6)}`;
      const bankRef =
        paymentMode === "UPI"
          ? `UPI-REF-${Math.floor(100000000000 + Math.random() * 900000000000)}`
          : paymentMode === "NET_BANKING"
          ? `${selectedBank}-TXN-${Math.floor(10000000 + Math.random() * 90000000)}`
          : `RUPAY-AUTH-${Math.floor(100000 + Math.random() * 900000)}`;

      const newChallan: GovernmentChallan = {
        challanId,
        grn,
        cin,
        applicationId,
        formId,
        serviceName: serviceTitle,
        departmentId: "DEP-REV",
        departmentName,
        ministry: ministryName,
        headOfAccount: "0070-60-800-01 Fees for E-Governance Services",
        ddoCode: "DDO-204918 - Pune Treasury Circle",
        treasuryCode: "CYBER-TREASURY-MH",
        citizenId,
        citizenName,
        citizenMobile,
        amount,
        convenienceFee: 0,
        totalPaid: amount,
        paymentMode,
        bankName:
          paymentMode === "UPI"
            ? "BHIM UPI (NPCI Direct Settlement)"
            : paymentMode === "NET_BANKING"
            ? TREASURY_BANKS.find((b) => b.id === selectedBank)?.name
            : "NPCI RuPay Platinum Debit",
        bankReferenceNumber: bankRef,
        paymentDate: new Date().toISOString(),
        status: "SUCCESS",
        qrData: `https://bharatkosh.gov.in/verify?grn=${grn}&cin=${cin}&amt=${amount}`,
        digitalSignature: `SHA256:${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`,
      };

      pushChallan(newChallan);
      paymentService.createChallan(newChallan).catch(() => {});

      pushActivity(
        `e-Payment confirmed: ₹${amount.toFixed(2)} via ${paymentMode} (GRN: ${grn}) for ${serviceTitle}`,
        "SUCCESS",
      );

      pushNotification({
        userId: citizenId,
        type: "DOCUMENT_ISSUED",
        category: "DOCUMENT",
        priority: "NORMAL",
        title: `Payment Receipt Generated (GRN: ${grn})`,
        message: `Your payment of ₹${amount.toFixed(2)} for ${serviceTitle} was successfully accepted by State Cyber Treasury.`,
      });

      setReceiptChallan(newChallan);
      toast.success(`Payment of ₹${amount.toFixed(2)} Successful!`, {
        description: `Government Reference Number (GRN): ${grn}`,
      });
    } catch {
      toast.error("Payment failed. Please retry.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleCompleteProceed = () => {
    if (receiptChallan) {
      onPaymentSuccess(receiptChallan);
    }
    onOpenChange(false);
    setReceiptChallan(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border shadow-2xl">
        {/* Tricolor Ribbon */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808]" />

        {/* RECEIPT VIEW */}
        {receiptChallan ? (
          <div className="p-6 space-y-5">
            {/* Success Banner */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="size-8 text-emerald-600 shrink-0" />
              <div>
                <h3 className="font-bold text-sm">Payment Successful — Official Payment Receipt Generated</h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  Government Receipt Accounting System (e-GRAS) / Bharatkosh confirmation recorded.
                </p>
              </div>
            </div>

            {/* Official Payment Receipt Paper */}
            <div className="border rounded-xl p-5 bg-card space-y-4 shadow-sm relative overflow-hidden">
              {/* Watermark */}
              <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none text-9xl font-bold">
                ₹
              </div>

              {/* Header */}
              <div className="text-center border-b pb-3 space-y-1">
                <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">
                  Government of India · State Cyber Treasury
                </p>
                <h2 className="text-base font-extrabold text-foreground tracking-tight">
                  OFFICIAL GOVERNMENT PAYMENT RECEIPT & TAX INVOICE
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  (Issued under Treasury Rule 115 / Bharatkosh NTRP Framework)
                </p>
              </div>

              {/* Key Reference Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2 rounded bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold">GRN</p>
                  <p className="font-mono font-bold text-primary">{receiptChallan.grn}</p>
                </div>
                <div className="p-2 rounded bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold">Payment Ref (CIN)</p>
                  <p className="font-mono font-bold text-foreground">{receiptChallan.cin}</p>
                </div>
                <div className="p-2 rounded bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold">Payment Mode</p>
                  <p className="font-bold text-foreground">{receiptChallan.paymentMode}</p>
                </div>
                <div className="p-2 rounded bg-muted/40">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold">Status</p>
                  <Badge className="bg-emerald-600 text-white text-[10px] h-4">
                    {receiptChallan.status}
                  </Badge>
                </div>
              </div>

              {/* Details List */}
              <div className="space-y-1.5 text-xs divide-y">
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Payer / Citizen Name:</span>
                  <span className="font-bold text-foreground">{receiptChallan.citizenName} ({receiptChallan.citizenId})</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Service / Scheme:</span>
                  <span className="font-medium text-foreground">{receiptChallan.serviceName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Department / Ministry:</span>
                  <span className="font-medium text-foreground">{receiptChallan.departmentName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Head of Account:</span>
                  <span className="font-mono text-[11px] text-foreground">{receiptChallan.headOfAccount}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">DDO Reference:</span>
                  <span className="font-mono text-[11px] text-foreground">{receiptChallan.ddoCode}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Settlement Bank:</span>
                  <span className="font-medium text-foreground">{receiptChallan.bankName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Bank Reference No:</span>
                  <span className="font-mono text-xs font-semibold text-foreground">{receiptChallan.bankReferenceNumber}</span>
                </div>
                <div className="flex justify-between py-1 font-bold">
                  <span className="text-foreground">Total Amount Paid:</span>
                  <span className="text-emerald-600 text-sm">₹{receiptChallan.amount.toFixed(2)}</span>
                </div>
              </div>

              {/* Digital Signature */}
              <div className="pt-2 flex items-center justify-between text-[10px] text-muted-foreground border-t">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-600" />
                  <span>Digitally Signed by State Cyber Treasury HSM</span>
                </div>
                <span className="font-mono truncate max-w-[200px]">{receiptChallan.digitalSignature}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handlePrintReceipt} className="gap-1.5 text-xs">
                  <Printer className="size-3.5" /> Print Payment Receipt
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(receiptChallan.grn);
                    toast.success("GRN copied to clipboard!");
                  }}
                  className="gap-1.5 text-xs"
                >
                  <Copy className="size-3.5" /> Copy GRN
                </Button>
              </div>
              <Button
                size="sm"
                onClick={handleCompleteProceed}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1.5 w-full sm:w-auto"
              >
                Proceed to Application Acknowledgment <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          /* PAYMENT CHECKOUT VIEW - EXACT PIXEL MATCH TO USER'S SCREENSHOT */
          <div className="p-6 space-y-5">
            {/* Header */}
            <DialogHeader className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
                    <Landmark className="size-5" />
                  </div>
                  <div>
                    <DialogTitle className="text-base font-bold text-foreground tracking-tight">
                      e-GRAS Cyber Treasury Gateway
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                      Bharatkosh & Controller General of Accounts (CGA) integrated payment portal
                    </DialogDescription>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-muted-foreground block">Session Expires in</span>
                  <p className="font-mono font-bold text-amber-600 dark:text-amber-500 text-sm">
                    {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                  </p>
                </div>
              </div>
            </DialogHeader>

            {/* Service & Fee Summary Card */}
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {departmentName.toUpperCase()}
                  </p>
                  <h4 className="text-base font-bold text-foreground mt-0.5">{serviceTitle}</h4>
                </div>
                <div className="sm:text-right">
                  <span className="text-[11px] text-muted-foreground block">Payable Government Fee</span>
                  <p className="text-2xl font-black text-foreground">₹{amount.toFixed(2)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground pt-0.5">
                <div>
                  <span className="font-bold text-foreground">Head of Account:</span> 0070-60-800
                </div>
                <div>
                  <span className="font-bold text-foreground">Convenience Fee:</span> ₹0.00 (Free)
                </div>
                <div>
                  <span className="font-bold text-foreground">Beneficiary:</span> Consolidated Fund of India
                </div>
              </div>
            </div>

            {/* Payment Method Segmented Tabs */}
            <Tabs value={paymentMode} onValueChange={(v) => setPaymentMode(v as PaymentMode)}>
              <TabsList className="grid grid-cols-3 h-11 w-full bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
                <TabsTrigger
                  value="UPI"
                  className="text-xs font-semibold gap-1.5 data-[state=active]:bg-white dark:data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg"
                >
                  <Smartphone className="size-3.5" /> UPI / QR Code
                </TabsTrigger>
                <TabsTrigger
                  value="NET_BANKING"
                  className="text-xs font-semibold gap-1.5 data-[state=active]:bg-white dark:data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg"
                >
                  <Building className="size-3.5" /> Net Banking
                </TabsTrigger>
                <TabsTrigger
                  value="RUPAY_CARD"
                  className="text-xs font-semibold gap-1.5 data-[state=active]:bg-white dark:data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg"
                >
                  <CreditCard className="size-3.5" /> RuPay Card
                </TabsTrigger>
              </TabsList>

              {/* UPI Tab */}
              <TabsContent value="UPI" className="space-y-4 pt-3">
                <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-card">
                  {/* Clean Bharatkosh / BHIM QR Code Container */}
                  <div className="flex flex-col items-center gap-2 shrink-0 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white shadow-sm">
                    <div className="size-32 bg-white rounded p-1 flex items-center justify-center relative">
                      {/* Realistic SVG QR matrix */}
                      <svg viewBox="0 0 100 100" className="size-28 text-slate-900 fill-current">
                        {/* Top-Left Position Square */}
                        <rect x="5" y="5" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="5" />
                        <rect x="13" y="13" width="10" height="10" rx="2" fill="currentColor" />
                        
                        {/* Top-Right Position Square */}
                        <rect x="69" y="5" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="5" />
                        <rect x="77" y="13" width="10" height="10" rx="2" fill="currentColor" />

                        {/* Bottom-Left Position Square */}
                        <rect x="5" y="69" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="5" />
                        <rect x="13" y="77" width="10" height="10" rx="2" fill="currentColor" />

                        {/* Matrix data blocks */}
                        <rect x="37" y="6" width="6" height="6" rx="1" />
                        <rect x="49" y="6" width="6" height="6" rx="1" />
                        <rect x="57" y="14" width="6" height="6" rx="1" />
                        <rect x="37" y="22" width="6" height="6" rx="1" />
                        <rect x="49" y="22" width="6" height="6" rx="1" />
                        <rect x="6" y="37" width="6" height="6" rx="1" />
                        <rect x="14" y="45" width="6" height="6" rx="1" />
                        <rect x="22" y="37" width="6" height="6" rx="1" />
                        <rect x="6" y="55" width="6" height="6" rx="1" />
                        <rect x="69" y="37" width="6" height="6" rx="1" />
                        <rect x="77" y="45" width="6" height="6" rx="1" />
                        <rect x="87" y="37" width="6" height="6" rx="1" />
                        <rect x="69" y="55" width="6" height="6" rx="1" />
                        <rect x="87" y="55" width="6" height="6" rx="1" />
                        <rect x="37" y="69" width="6" height="6" rx="1" />
                        <rect x="49" y="77" width="6" height="6" rx="1" />
                        <rect x="57" y="85" width="6" height="6" rx="1" />
                        <rect x="69" y="69" width="6" height="6" rx="1" />
                        <rect x="77" y="77" width="6" height="6" rx="1" />
                        <rect x="87" y="85" width="6" height="6" rx="1" />
                        <rect x="37" y="87" width="6" height="6" rx="1" />
                        <rect x="49" y="87" width="6" height="6" rx="1" />
                        <rect x="6" y="47" width="6" height="6" rx="1" />
                        <rect x="22" y="53" width="6" height="6" rx="1" />
                      </svg>
                      {/* Center BHIM Badge */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="px-2 py-0.5 rounded-full bg-white border border-slate-300 shadow-sm flex items-center justify-center">
                          <span className="text-[9px] font-black tracking-wider text-[#097939]">BHIM</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-slate-800">Scan via Any UPI App</span>
                  </div>

                  {/* UPI VPA form */}
                  <div className="flex-1 space-y-3 w-full">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        Or Enter Virtual Payment Address (UPI ID)
                      </label>
                      <Input
                        placeholder="e.g. mobile@upi or username@sbi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="h-10 text-xs font-mono"
                      />
                      <p className="text-[10px] text-muted-foreground">Supported: Google Pay, PhonePe, BHIM, Paytm, SBI Pay</p>
                    </div>

                    <div className="rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/40 p-2.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                      <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                      <span>Zero Merchant Discount Rate (MDR) under Ministry of Finance guidelines.</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Net Banking Tab */}
              <TabsContent value="NET_BANKING" className="space-y-4 pt-3">
                <div className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-card space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Select State Cyber Treasury Empaneled Bank</label>
                    <Select value={selectedBank} onValueChange={setSelectedBank}>
                      <SelectTrigger className="h-10 text-xs">
                        <SelectValue placeholder="Choose bank" />
                      </SelectTrigger>
                      <SelectContent>
                        {TREASURY_BANKS.map((b) => (
                          <SelectItem key={b.id} value={b.id} className="text-xs">
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/40 p-3 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2">
                    <Info className="size-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Direct Treasury Settlement</p>
                      <p className="text-[11px] text-blue-700 dark:text-blue-300">
                        You will be authenticated via your bank's secure e-Tax payment portal. Your account will be debited directly into the Treasury Head of Account.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* RuPay Card Tab */}
              <TabsContent value="RUPAY_CARD" className="space-y-4 pt-3">
                <div className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-card space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-foreground">Card Number</label>
                      <Badge variant="outline" className="text-[10px] text-emerald-700 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40">
                        RuPay Preferred (Zero Surcharge)
                      </Badge>
                    </div>
                    <Input
                      placeholder="16-digit card number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="h-10 text-xs font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">Expiry (MM/YY)</label>
                      <Input
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="h-10 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-foreground">CVV</label>
                      <Input
                        placeholder="3 digits"
                        type="password"
                        maxLength={3}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="h-10 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Cardholder Name</label>
                    <Input
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className="h-10 text-xs"
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Security Notice & Submit Button */}
            <div className="pt-3 space-y-3 border-t">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Lock className="size-3.5 text-emerald-600" />
                  256-bit TLS Encrypted · RBI Approved Gateway
                </span>
                <span className="font-mono text-xs">Payer: <strong className="text-foreground">{citizenName}</strong></span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  disabled={isProcessing}
                  className="text-xs px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleExecutePayment}
                  disabled={isProcessing}
                  className="text-xs font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white min-w-[170px] h-9 shadow-sm"
                >
                  {isProcessing ? (
                    <>
                      <RotateCcw className="size-3.5 animate-spin" /> Verifying with Treasury...
                    </>
                  ) : (
                    <>
                      Pay ₹{amount.toFixed(2)} via {paymentMode === "UPI" ? "UPI" : paymentMode === "NET_BANKING" ? "Net Banking" : "RuPay"} <ArrowRight className="size-3.5" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
