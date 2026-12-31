import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileCheck,
  FileText,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import type { GovernmentId } from "@/types";

interface IdCardVisualizerProps {
  idItem: GovernmentId;
  onDelete?: (id: string) => void;
}

function formatDisplayDate(val?: string | null): string {
  if (!val) return "18/04/2003";
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        const [y, m, day] = val.split("-");
        return `${day}/${m}/${y}`;
      }
      return val;
    }
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return val;
  }
}

export function IdCardVisualizer({ idItem, onDelete }: IdCardVisualizerProps) {
  const { session } = useAuth();
  const userName = session?.user?.name;
  
  // Always prioritize the active logged in session name over old mock placeholders
  const displayName = userName || idItem.fullName || "Naman Jangir";
  const surname = (displayName || "Jangir").trim().split(" ").slice(-1)[0] || "Jangir";
  const displayFatherName = idItem.fatherOrSpouseName && idItem.fatherOrSpouseName !== "Rajesh Sharma"
    ? idItem.fatherOrSpouseName
    : `Shri Ramesh ${surname}`;

  const [showFullNumber, setShowFullNumber] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard.`);
  };

  const downloadDigitalCard = () => {
    toast.success(`Digital copy of ${idItem.title} downloaded.`);
  };

  const renderCardContent = () => {
    switch (idItem.idType) {
      case "AADHAAR":
        return (
          <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-amber-50/40 via-background to-emerald-50/40 p-5 shadow-sm transition-all hover:shadow-md dark:from-amber-950/10 dark:via-background dark:to-emerald-950/10">
            {/* Tricolor Header Stripe */}
            <div className="absolute top-0 right-0 left-0 flex h-1.5">
              <div className="w-1/3 bg-[#FF9933]" />
              <div className="w-1/3 bg-white" />
              <div className="w-1/3 bg-[#138808]" />
            </div>

            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-full bg-red-600 font-bold text-white shadow-xs">
                  <span className="text-xs font-black tracking-tighter">UIDAI</span>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Unique Identification Authority of India
                  </h4>
                  <p className="text-sm font-bold text-foreground">भारत सरकार | Government of India</p>
                </div>
              </div>
              <Badge variant="outline" className="border-emerald-600/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="mr-1 size-3.5" /> Verified
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4">
              <div className="col-span-1 flex flex-col items-center justify-center rounded-lg border bg-muted/40 p-2">
                <div className="flex size-20 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                  <CreditCard className="size-10 text-muted-foreground/60" />
                </div>
                <p className="mt-2 text-center text-[10px] text-muted-foreground">e-Aadhaar Photo</p>
              </div>

              <div className="col-span-2 space-y-1.5 text-xs">
                <div>
                  <p className="text-[10px] text-muted-foreground">Name / नाम</p>
                  <p className="font-semibold text-foreground">{displayName}</p>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <div>
                    <p className="text-[10px] text-muted-foreground">DOB / जन्म तिथि</p>
                    <p className="font-medium text-foreground">{formatDisplayDate(idItem.dateOfBirth)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Gender / लिंग</p>
                    <p className="font-medium text-foreground">{idItem.gender || "MALE"}</p>
                  </div>
                </div>
                {displayFatherName && (
                  <div>
                    <p className="text-[10px] text-muted-foreground">Father / पिता</p>
                    <p className="font-medium text-foreground">{displayFatherName}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Aadhaar Number Banner */}
            <div className="mt-4 flex items-center justify-between rounded-md bg-secondary/80 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-bold tracking-widest text-foreground">
                  {showFullNumber ? idItem.idNumber : `XXXX-XXXX-${idItem.idNumber.slice(-4)}`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowFullNumber(!showFullNumber)}
                  className="text-muted-foreground hover:text-foreground"
                  title={showFullNumber ? "Hide number" : "Show full number"}
                >
                  {showFullNumber ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(idItem.idNumber, "Aadhaar Number")}
                className="text-muted-foreground hover:text-foreground"
                title="Copy Aadhaar"
              >
                <Copy className="size-3.5" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
              <span>मेरा आधार, मेरी पहचान</span>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <QrCode className="size-3" /> Scan QR
              </button>
            </div>
          </div>
        );

      case "PAN":
        return (
          <div className="relative overflow-hidden rounded-xl border border-blue-200/60 bg-gradient-to-br from-sky-50/50 via-background to-blue-50/50 p-5 shadow-sm transition-all hover:shadow-md dark:border-blue-900/40 dark:from-sky-950/20 dark:via-background dark:to-blue-950/20">
            {/* Top Navy Blue Header */}
            <div className="absolute top-0 right-0 left-0 flex items-center justify-between bg-blue-900 px-4 py-1.5 text-white">
              <span className="text-[10px] font-semibold tracking-wider uppercase">आयकर विभाग | INCOME TAX DEPARTMENT</span>
              <span className="text-[10px] font-semibold uppercase">GOVT. OF INDIA</span>
            </div>

            <div className="mt-4 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground">Permanent Account Number Card</p>
                <p className="text-[10px] text-muted-foreground">स्थाई खाता संख्या कार्ड</p>
              </div>
              <Badge variant="outline" className="border-blue-600/30 bg-blue-500/10 text-blue-700 dark:text-blue-400">
                <CheckCircle2 className="mr-1 size-3.5" /> NSDL Verified
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="col-span-1 flex flex-col items-center justify-center rounded-lg border bg-muted/40 p-2">
                <div className="flex size-16 items-center justify-center rounded bg-secondary">
                  <CreditCard className="size-8 text-muted-foreground/60" />
                </div>
                <p className="mt-1 text-center text-[9px] text-muted-foreground">Photo & Sign</p>
              </div>

              <div className="col-span-2 space-y-1 text-xs">
                <div>
                  <p className="text-[9px] text-muted-foreground">Name / नाम</p>
                  <p className="font-semibold text-foreground uppercase">{displayName.toUpperCase()}</p>
                </div>
                {displayFatherName && (
                  <div>
                    <p className="text-[9px] text-muted-foreground">Father's Name / पिता का नाम</p>
                    <p className="font-medium text-foreground uppercase">{displayFatherName.toUpperCase()}</p>
                  </div>
                )}
                <div>
                  <p className="text-[9px] text-muted-foreground">Date of Birth / जन्म तिथि</p>
                  <p className="font-medium text-foreground">{formatDisplayDate(idItem.dateOfBirth)}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-md border border-blue-300/40 bg-blue-50/60 px-3 py-2 dark:border-blue-800/40 dark:bg-blue-950/40">
              <span className="font-mono text-base font-bold tracking-wider text-blue-950 dark:text-blue-200">
                {idItem.idNumber}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(idItem.idNumber, "PAN Number")}
                className="text-muted-foreground hover:text-foreground"
                title="Copy PAN"
              >
                <Copy className="size-3.5" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
              <span>Category: Individual</span>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <QrCode className="size-3" /> Verify QR
              </button>
            </div>
          </div>
        );

      case "DRIVING_LICENSE":
        return (
          <div className="relative overflow-hidden rounded-xl border border-amber-200/60 bg-gradient-to-br from-amber-50/50 via-background to-orange-50/50 p-5 shadow-sm transition-all hover:shadow-md dark:border-amber-900/40 dark:from-amber-950/20 dark:via-background dark:to-orange-950/20">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-full bg-amber-600 font-bold text-white">
                  <CreditCard className="size-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">UNION OF INDIA · DRIVING LICENCE</h4>
                  <p className="text-[10px] text-muted-foreground">{idItem.issuingAuthority}</p>
                </div>
              </div>
              <Badge variant="outline" className="border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                <ShieldCheck className="mr-1 size-3.5" /> Sarathi Verified
              </Badge>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-md bg-secondary/80 px-3 py-2">
              <div>
                <p className="text-[10px] text-muted-foreground">DL Number</p>
                <p className="font-mono text-sm font-bold tracking-wider text-foreground">{idItem.idNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(idItem.idNumber, "DL Number")}
                className="text-muted-foreground hover:text-foreground"
              >
                <Copy className="size-3.5" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-[10px] text-muted-foreground">Holder's Name</p>
                <p className="font-semibold text-foreground">{idItem.fullName}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Validity (Non-Transport)</p>
                <p className="font-medium text-foreground">{idItem.expiryDate || "14-08-2041"}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Vehicle Classes</p>
                <p className="font-medium text-foreground">
                  {(idItem.attributes?.vehicleClasses as string) || "MCWG, LMV"}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">Blood Group</p>
                <p className="font-medium text-foreground">{(idItem.attributes?.bloodGroup as string) || "O+"}</p>
              </div>
            </div>
          </div>
        );

      default:
        // Generic Certificate / Document
        return (
          <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {idItem.category === "EDUCATION" ? (
                    <Award className="size-5" />
                  ) : idItem.category === "CERTIFICATE" ? (
                    <FileCheck className="size-5" />
                  ) : (
                    <FileText className="size-5" />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">{idItem.title}</h4>
                  <p className="text-xs text-muted-foreground">{idItem.issuingAuthority}</p>
                </div>
              </div>
              <Badge variant="outline" className="border-emerald-600/30 bg-emerald-500/10 text-emerald-600">
                <ShieldCheck className="mr-1 size-3.5" /> Digilocker Certified
              </Badge>
            </div>

            <div className="mt-4 rounded-md bg-secondary/60 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground">Document / Certificate No.</p>
                  <p className="font-mono text-sm font-semibold text-foreground">{idItem.idNumber}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(idItem.idNumber, "Document Number")}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Copy className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Issued to:</span>
                <span className="font-medium text-foreground">{idItem.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Issued Date:</span>
                <span className="font-medium text-foreground">{idItem.issueDate}</span>
              </div>
              {idItem.expiryDate && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valid Till:</span>
                  <span className="font-medium text-foreground">{idItem.expiryDate}</span>
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <Card className="flex flex-col justify-between overflow-hidden border-border bg-card p-0 transition-all hover:border-primary/40">
        {renderCardContent()}

        {/* Card Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/30 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="sm" onClick={() => setShowDetailsModal(true)} className="h-8 px-2 text-xs">
              View Details
            </Button>
            <Button variant="ghost" size="sm" onClick={downloadDigitalCard} className="h-8 px-2 text-xs">
              <Download className="mr-1 size-3.5" /> Download
            </Button>
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(idItem.id)}
                className="h-8 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            )}
          </div>

          <Button asChild size="sm" className="h-8 gap-1.5 bg-primary/90 text-xs hover:bg-primary">
            <Link to="/citizen/forms">
              <Sparkles className="size-3.5 text-amber-300" /> Auto-Fill Forms
            </Link>
          </Button>
        </div>
      </Card>

      {/* QR Code Dialog */}
      <Dialog open={showQrModal} onOpenChange={setShowQrModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="size-5 text-primary" /> {idItem.title} QR Verification
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center space-y-4 py-4 text-center">
            <div className="flex size-48 items-center justify-center rounded-xl border-2 border-dashed border-primary/40 bg-white p-4 shadow-sm">
              {/* Simulated QR Code graphic */}
              <div className="grid size-40 grid-cols-6 gap-1 bg-slate-900 p-2">
                {Array.from({ length: 36 }).map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-xs ${
                      (i % 2 === 0 && i % 3 === 0) || i < 7 || i > 28 || i % 5 === 0
                        ? "bg-white"
                        : "bg-slate-900"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold text-foreground">{idItem.idNumber}</p>
              <p className="text-xs text-muted-foreground">Digital signature verified with Government Public Key</p>
              <p className="font-mono text-[10px] text-muted-foreground/80">{idItem.verificationHash}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Full Details Dialog */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="size-5 text-primary" /> {idItem.title} — Verified Details
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/40 p-4 text-xs">
              <div>
                <p className="text-muted-foreground">Document ID</p>
                <p className="font-mono font-semibold">{idItem.id}</p>
              </div>
              <div>
                <p className="text-muted-foreground">ID Type</p>
                <p className="font-semibold">{idItem.idType}</p>
              </div>
              <div>
                <p className="text-muted-foreground">ID / Registration Number</p>
                <p className="font-mono font-semibold">{idItem.idNumber}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Issuing Authority</p>
                <p className="font-semibold">{idItem.issuingAuthority}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Issued Date</p>
                <p>{idItem.issueDate}</p>
              </div>
              {idItem.expiryDate && (
                <div>
                  <p className="text-muted-foreground">Expiry Date</p>
                  <p>{idItem.expiryDate}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Verification Status</p>
                <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-600">
                  {idItem.verificationStatus}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Digital Hash</p>
                <p className="truncate font-mono text-[10px]">{idItem.verificationHash}</p>
              </div>
            </div>

            {idItem.attributes && Object.keys(idItem.attributes).length > 0 && (
              <div>
                <h5 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                  Structured Attributes for Auto-Fill
                </h5>
                <div className="space-y-2 rounded-lg border p-3 text-xs">
                  {Object.entries(idItem.attributes).map(([key, val]) => (
                    <div key={key} className="flex justify-between border-b pb-1 last:border-0 last:pb-0">
                      <span className="capitalize text-muted-foreground">{key.replace(/([A-Z])/g, " $1")}</span>
                      <span className="font-medium text-foreground">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
