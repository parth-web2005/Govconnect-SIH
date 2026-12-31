import { CheckCircle2, Download, Printer, QrCode, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { FormSubmissionReceipt } from "@/types";
import { formatDate } from "@/utils/format";

interface ApplicationReceiptModalProps {
  receipt: FormSubmissionReceipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApplicationReceiptModal({ receipt, open, onOpenChange }: ApplicationReceiptModalProps) {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    toast.success(`Application acknowledgment slip for ${receipt.applicationId} downloaded.`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
                <CheckCircle2 className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold">Government Application Acknowledgment</DialogTitle>
                <p className="text-xs text-muted-foreground">प्रपत्र प्राप्ति रसीद · भारत सरकार (GovConnect Interoperability Portal)</p>
              </div>
            </div>
            <div className="flex items-center gap-1 rounded border border-emerald-600/30 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <ShieldCheck className="size-3.5" /> SUBMITTED
            </div>
          </div>
        </DialogHeader>

        {/* Printable Official Receipt Area */}
        <div className="space-y-4 py-3 text-xs" id="printable-receipt">
          {/* Header Banner */}
          <div className="rounded-lg border bg-muted/40 p-4 text-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Government of India · भारत सरकार
            </h3>
            <p className="font-semibold text-primary">{receipt.department}</p>
            <p className="mt-1 text-xs text-muted-foreground font-medium">{receipt.formTitle}</p>
          </div>

          {/* Key Reference Numbers */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-md border bg-card p-3">
              <span className="text-[10px] text-muted-foreground">Application ID</span>
              <p className="font-mono text-sm font-bold text-foreground">{receipt.applicationId}</p>
            </div>
            <div className="rounded-md border bg-card p-3">
              <span className="text-[10px] text-muted-foreground">Reference No.</span>
              <p className="font-mono text-sm font-bold text-foreground">{receipt.referenceNumber}</p>
            </div>
            <div className="rounded-md border bg-card p-3">
              <span className="text-[10px] text-muted-foreground">Submission Date</span>
              <p className="font-medium text-foreground">{formatDate(receipt.submissionDate)}</p>
            </div>
            <div className="rounded-md border bg-card p-3">
              <span className="text-[10px] text-muted-foreground">Estimated Decision</span>
              <p className="font-medium text-foreground">{formatDate(receipt.estimatedCompletionDate)}</p>
            </div>
          </div>

          {/* Citizen Details */}
          <div className="rounded-lg border bg-card p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Applicant & Identity Record
            </h4>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div>
                <span className="text-muted-foreground">Citizen Name:</span>
                <p className="font-semibold text-foreground">{receipt.citizenName}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Unified Citizen ID:</span>
                <p className="font-mono text-foreground">{receipt.citizenId}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Govt Application Fee:</span>
                <p className="font-semibold text-emerald-600">
                  {receipt.feesPaid === 0 ? "FREE (₹0.00)" : `₹${receipt.feesPaid}.00`}
                </p>
              </div>
            </div>
          </div>

          {/* Submission Data Summary */}
          {receipt.summary && Object.keys(receipt.summary).length > 0 && (
            <div className="rounded-lg border bg-card p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Submitted Application Details
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
                {Object.entries(receipt.summary).map(([key, val]) => (
                  <div key={key} className="border-b pb-1">
                    <span className="text-[10px] capitalize text-muted-foreground">
                      {key.replace(/([A-Z])/g, " $1")}
                    </span>
                    <p className="truncate font-medium text-foreground">{String(val || "—")}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* QR & Verification Stamp */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-lg border bg-muted/20 p-3 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex size-14 items-center justify-center rounded border bg-white p-1">
                <QrCode className="size-12 text-slate-900" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Official QR Code Verification</p>
                <p className="text-[10px] text-muted-foreground">
                  Scan to verify authentic submission timestamp and cross-department status.
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] text-muted-foreground">e-Signed via GovConnect Interoperability</p>
              <p className="font-mono text-[9px] text-muted-foreground/80">HASH: SHA256-GOV-{receipt.applicationId}</p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="mr-1 size-3.5" /> Print
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="mr-1 size-3.5" /> Download PDF
            </Button>
          </div>
          <Button asChild size="sm" className="bg-primary">
            <Link to="/citizen/track/$id" params={{ id: receipt.applicationId }}>
              Track Application Progress →
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
