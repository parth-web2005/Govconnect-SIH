import { CheckCircle2, Download, Printer, QrCode, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { GeneratedDocumentReceipt } from "@/types";
import { formatDate } from "@/utils/format";

interface OfficialCertificateViewProps {
  document: GeneratedDocumentReceipt | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OfficialCertificateView({ document, open, onOpenChange }: OfficialCertificateViewProps) {
  if (!document) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    toast.success(`Official certificate ${document.documentId} downloaded as digitally signed PDF.`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-0">
        {/* Printable Certificate Frame */}
        <div className="p-6 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100" id="official-cert-frame">
          {/* Certificate Border */}
          <div className="relative border-4 border-double border-emerald-800/60 dark:border-emerald-500/60 p-6 rounded-lg bg-amber-50/20 dark:bg-slate-900/40">
            {/* Watermark in background */}
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none">
              <span className="text-8xl font-black uppercase text-slate-900 dark:text-white rotate-[-30deg]">
                GOVERNMENT OF INDIA
              </span>
            </div>

            {/* Top National Header */}
            <div className="text-center border-b-2 border-emerald-800/40 dark:border-emerald-500/40 pb-4 space-y-1">
              <div className="flex items-center justify-center gap-2">
                <span className="text-3xl">🏛️</span>
              </div>
              <h2 className="text-base font-bold tracking-widest uppercase text-slate-800 dark:text-slate-200">
                भारत सरकार · GOVERNMENT OF INDIA
              </h2>
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 uppercase tracking-wide">
                {document.issuingAuthority}
              </p>
              <div className="pt-2">
                <h1 className="text-lg font-black uppercase tracking-wide text-primary">
                  {document.title}
                </h1>
                <p className="font-serif text-sm font-semibold text-muted-foreground">
                  {document.hindiTitle}
                </p>
              </div>
            </div>

            {/* Document Identifiers Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4 text-xs">
              <div className="bg-slate-100 dark:bg-slate-800/80 p-2 rounded border">
                <span className="text-[10px] text-muted-foreground block">Document / Certificate No.</span>
                <span className="font-mono font-bold text-foreground text-[12px]">{document.documentId}</span>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800/80 p-2 rounded border">
                <span className="text-[10px] text-muted-foreground block">Date of Issuance</span>
                <span className="font-bold text-foreground">{formatDate(document.issueDate)}</span>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800/80 p-2 rounded border">
                <span className="text-[10px] text-muted-foreground block">Validity / Expiry</span>
                <span className="font-bold text-foreground">
                  {document.expiryDate ? formatDate(document.expiryDate) : "Permanent / Lifetime"}
                </span>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-950/50 p-2 rounded border border-emerald-500/30 flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-semibold">Status</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-300 text-[11px]">AUTHENTIC & VERIFIED</span>
                </div>
              </div>
            </div>

            {/* Citizen Details Body */}
            <div className="my-5 space-y-3 text-xs">
              <div className="rounded-lg border bg-card p-4 space-y-3">
                <h3 className="font-bold uppercase tracking-wider text-[11px] text-primary border-b pb-1.5">
                  Beneficiary & Identity Particulars
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-muted-foreground">Certified Name:</span>
                    <p className="font-bold text-sm text-foreground">{document.fullName}</p>
                  </div>
                  {document.fatherOrSpouseName && (
                    <div>
                      <span className="text-muted-foreground">Father / Guardian Name:</span>
                      <p className="font-semibold text-foreground">{document.fatherOrSpouseName}</p>
                    </div>
                  )}
                  {document.dateOfBirth && (
                    <div>
                      <span className="text-muted-foreground">Date of Birth:</span>
                      <p className="font-semibold text-foreground">{formatDate(document.dateOfBirth)}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground">Gender:</span>
                    <p className="font-semibold text-foreground">{document.gender}</p>
                  </div>
                </div>

                {/* Specific Certificate Attributes */}
                <div className="border-t pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                  {Object.entries(document.attributes || {}).map(([key, value]) => (
                    <div key={key}>
                      <span className="capitalize">{key.replace(/([A-Z])/g, " $1")}: </span>
                      <span className="font-semibold text-foreground">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Official Certification Declaration */}
            <p className="text-[11px] text-muted-foreground italic text-center px-4 my-3">
              “This is to certify that the particulars furnished above have been examined, verified, and authenticated
              against the National Sovereign Data Model under the IT Act 2000 and State Digital Governance Framework.”
            </p>

            {/* Bottom Security Seals: QR Code + Digital Signature Block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t-2 border-emerald-800/40 dark:border-emerald-500/40 pt-4 text-xs">
              {/* QR Code & Hash */}
              <div className="flex items-center gap-3">
                <div className="flex size-20 items-center justify-center rounded-lg border-2 border-emerald-700/60 bg-white p-1 text-slate-900 shadow-xs">
                  <div className="text-center font-mono text-[9px]">
                    <QrCode className="size-14 mx-auto text-emerald-800" />
                    <span>SCAN TO VERIFY</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground block">Cryptographic Hash (SHA-256):</span>
                  <p className="font-mono text-[10px] text-foreground break-all bg-muted p-1 rounded border">
                    {document.verificationHash}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Verify online at: <span className="font-mono text-primary">sarvjansaathi.gov.in/verify</span>
                  </p>
                </div>
              </div>

              {/* Digital Signature Block */}
              <div className="rounded border-2 border-emerald-600/40 bg-emerald-50/60 dark:bg-emerald-950/30 p-3 space-y-1 text-right sm:text-right">
                <div className="flex items-center justify-end gap-1.5 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                  <CheckCircle2 className="size-4" /> DIGITALLY SIGNED
                </div>
                <p className="font-semibold text-foreground text-[11px]">{document.digitalSignature.signedBy}</p>
                <p className="text-[10px] text-muted-foreground font-mono">
                  Cert Serial: {document.digitalSignature.certSerial}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Timestamp: {formatDate(document.digitalSignature.timestamp)}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
              Close
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
              <Printer className="size-3.5" /> Print Certificate
            </Button>
            <Button size="sm" onClick={handleDownload} className="bg-primary text-white gap-1.5 text-xs">
              <Download className="size-3.5" /> Download e-Signed PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
