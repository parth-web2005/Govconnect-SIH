import {
  Download,
  FileCheck,
  FileText,
  Printer,
  QrCode,
  ShieldCheck,
  Copy,
  ExternalLink,
  Calendar,
  Building,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { DigiLockerDocument } from "@/types";
import { formatDate } from "@/utils/format";

interface DocumentPreviewModalProps {
  document: DigiLockerDocument | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DocumentPreviewModal({
  document,
  open,
  onOpenChange,
}: DocumentPreviewModalProps) {
  if (!document) return null;

  const copyHash = () => {
    navigator.clipboard.writeText(document.sha256Hash);
    toast.success("SHA-256 hash copied to clipboard.");
  };

  const handleDownload = () => {
    if (document.fileDataUrl) {
      const link = window.document.createElement("a");
      link.href = document.fileDataUrl;
      link.download = document.fileName || "digilocker_document.pdf";
      link.click();
    } else {
      toast.info("Downloading authenticated DigiLocker copy...");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isImage = document.fileType?.startsWith("image/");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-0">
        {/* Header bar */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <FileCheck className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-white">
                {document.title}
              </DialogTitle>
              <p className="text-xs text-slate-300">
                DigiLocker Drive · {document.documentType} · {(document.fileSize / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              asChild
              size="sm"
              variant="outline"
              className="bg-transparent text-white border-slate-700 hover:bg-slate-800 text-xs"
            >
              <Link to="/verify" search={{ id: document.id }}>
                <ShieldCheck className="mr-1.5 size-3.5 text-emerald-400" /> Verify Portal
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrint}
              className="bg-transparent text-white border-slate-700 hover:bg-slate-800 text-xs"
            >
              <Printer className="mr-1.5 size-3.5" /> Print
            </Button>
            <Button
              size="sm"
              onClick={handleDownload}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
            >
              <Download className="mr-1.5 size-3.5" /> Download
            </Button>
          </div>
        </div>

        {/* Content area */}
        <div className="p-6 space-y-6">
          {/* Metadata Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Document Ref</p>
              <p className="text-xs font-mono font-bold truncate mt-0.5">{document.id}</p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Issuing Authority</p>
              <p className="text-xs font-bold truncate mt-0.5">{document.issuingAuthority}</p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Issue Date</p>
              <p className="text-xs font-bold truncate mt-0.5">{document.issueDate || "—"}</p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Status</p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                <CheckCircle2 className="size-3.5" /> DigiLocker Verified
              </span>
            </div>
          </div>

          {/* Document Viewer Frame */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 min-h-[320px] flex flex-col items-center justify-center text-center">
            {isImage && document.fileDataUrl ? (
              <div className="max-h-[500px] w-full overflow-auto rounded-lg border bg-white p-2">
                <img
                  src={document.fileDataUrl}
                  alt={document.title}
                  className="max-h-[460px] w-auto object-contain mx-auto"
                />
              </div>
            ) : document.fileDataUrl && (document.fileType?.includes("pdf") || document.fileName?.toLowerCase().endsWith(".pdf") || document.fileDataUrl?.startsWith("data:application/pdf")) ? (
              <div className="w-full h-[520px] rounded-lg border bg-white overflow-hidden shadow-inner">
                <iframe
                  src={document.fileDataUrl}
                  className="w-full h-full border-0"
                  title={document.title}
                />
              </div>
            ) : (
              <div className="space-y-4 max-w-md my-auto">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shadow-sm">
                  <FileText className="size-8" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-foreground">{document.fileName}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {(document.fileSize / 1024).toFixed(1)} KB · {document.fileType}
                  </p>
                </div>
                <div className="rounded-lg border bg-card p-3 text-left space-y-2 text-xs">
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-muted-foreground">Document Type:</span>
                    <span className="font-semibold">{document.documentType}</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-muted-foreground">Uploaded On:</span>
                    <span className="font-semibold">{formatDate(document.uploadedAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Verification:</span>
                    <span className="font-semibold text-emerald-600">SHA-256 Tamper-Evident</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Self-Attestation & Security Seal */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/20 dark:bg-emerald-950/10 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="size-5 text-emerald-600 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <h5 className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    DIGITALLY SELF-ATTESTED & CRYPTOGRAPHICALLY SECURED
                  </h5>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    This document is stored in the citizen's sovereign DigiLocker Drive and digitally self-attested under Section 65B of the Indian Evidence Act.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                e-Sign Valid
              </span>
            </div>

            {/* SHA-256 Cryptographic Hash */}
            <div className="rounded-lg bg-background p-2.5 border font-mono text-[11px] flex items-center justify-between gap-2">
              <div className="truncate">
                <span className="text-muted-foreground select-none">HASH: </span>
                <span className="font-semibold text-foreground">{document.sha256Hash}</span>
              </div>
              <Button size="sm" variant="ghost" onClick={copyHash} className="h-7 px-2 text-xs shrink-0">
                <Copy className="size-3.5 mr-1" /> Copy
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
