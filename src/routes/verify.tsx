import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck,
  FileUp,
  Printer,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/layouts/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { documentService } from "@/services";
import type { GeneratedDocumentReceipt, VerificationLookupResult } from "@/types";
import { formatDate } from "@/utils/format";
import { OfficialCertificateView } from "@/components/locker/OfficialCertificateView";
import { QrCameraScanner } from "@/components/verify/QrCameraScanner";
import { DocumentFileUploadVerify } from "@/components/verify/DocumentFileUploadVerify";

export const Route = createFileRoute("/verify")({
  head: () => ({
    meta: [
      { title: "National Document Verification Portal — Sarvjan Saathi" },
      {
        name: "description",
        content:
          "Public verification portal to authenticate Indian Government certificates, IDs, and licenses using cryptographic SHA-256 verification and digital signatures.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    id: (search["id"] as string) || (search["docId"] as string) || "",
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const search = useSearch({ from: "/verify" });
  const [query, setQuery] = useState(search.id || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationLookupResult | null>(null);
  const [viewingDoc, setViewingDoc] = useState<GeneratedDocumentReceipt | null>(null);
  const [mode, setMode] = useState<"SEARCH" | "UPLOAD" | "CAMERA">("SEARCH");

  const executeVerify = async (docIdToVerify: string) => {
    const target = docIdToVerify.trim();
    if (!target) {
      toast.error("Please enter a Document ID or Cryptographic Hash.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await documentService.verify(target);
      setResult(res);
      if (res.verified) {
        toast.success("Document authentic and verified!");
      } else {
        toast.error("Verification failed: Document not found.");
      }
    } catch (err) {
      setResult({
        verified: false,
        message: `Unable to verify document "${target}". No matching record found in the sovereign registry.`,
        verifiedAt: new Date().toISOString(),
        verificationHashMatch: false,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (search.id) {
      setQuery(search.id);
      executeVerify(search.id);
    }
  }, [search.id]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeVerify(query);
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    toast.success("Cryptographic hash copied to clipboard.");
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
            <span>National Sovereign Verification Gateway · CCA Certified</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Verify Government Document Authenticity
          </h1>
          <p className="max-w-2xl mx-auto text-sm text-muted-foreground font-serif">
            “सर्वजन हिताय सर्वजन सुखाय” · Authenticate Domicile, Income, Student, Skill, and DigiLocker certificates issued by Sarvjan Saathi.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant={mode === "SEARCH" ? "default" : "outline"}
            onClick={() => setMode("SEARCH")}
            className="text-xs sm:text-sm gap-1.5 h-10 px-4"
          >
            <Search className="size-4" /> Enter Document ID / Hash
          </Button>

          <Button
            type="button"
            variant={mode === "UPLOAD" ? "default" : "outline"}
            onClick={() => setMode("UPLOAD")}
            className="text-xs sm:text-sm gap-1.5 h-10 px-4"
          >
            <FileUp className="size-4" /> Upload & Scan Document File
          </Button>

          <Button
            type="button"
            variant={mode === "CAMERA" ? "default" : "outline"}
            onClick={() => setMode("CAMERA")}
            className="text-xs sm:text-sm gap-1.5 h-10 px-4"
          >
            <Camera className="size-4" /> Live Camera / QR Scanner
          </Button>
        </div>

        {/* Mode 1: Search Form Card */}
        {mode === "SEARCH" && (
          <Card className="border-primary/30 shadow-md">
            <CardContent className="p-6">
              <form onSubmit={handleSearchSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="verify-query" className="text-sm font-semibold text-foreground">
                    Enter Document ID, Certificate Number, or SHA-256 Hash
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Search className="absolute top-3 left-3 size-4 text-muted-foreground" />
                      <Input
                        id="verify-query"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="e.g. DOC-DOM-2026-89421 or DOC-INC-2026-31940..."
                        className="pl-9 h-11 text-sm font-mono"
                        required
                      />
                    </div>
                    <Button type="submit" disabled={loading} className="h-11 px-6 bg-primary text-white gap-2 font-semibold">
                      <ShieldCheck className="size-4" />
                      {loading ? "Verifying..." : "Verify Authenticity"}
                    </Button>
                  </div>
                </div>

                {/* Sample Document Quick Buttons */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground pt-1">
                  <span>Try sample verified documents:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("DOC-DOM-2026-89421");
                      executeVerify("DOC-DOM-2026-89421");
                    }}
                    className="rounded bg-muted px-2 py-1 font-mono text-[11px] hover:bg-secondary text-primary underline"
                  >
                    DOC-DOM-2026-89421 (Domicile)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("DOC-INC-2026-31940");
                      executeVerify("DOC-INC-2026-31940");
                    }}
                    className="rounded bg-muted px-2 py-1 font-mono text-[11px] hover:bg-secondary text-primary underline"
                  >
                    DOC-INC-2026-31940 (Income)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("DIGI-DOC-10492-01");
                      executeVerify("DIGI-DOC-10492-01");
                    }}
                    className="rounded bg-muted px-2 py-1 font-mono text-[11px] hover:bg-secondary text-primary underline"
                  >
                    DIGI-DOC-10492-01 (10th Marksheet)
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Mode 2: Document File Upload */}
        {mode === "UPLOAD" && (
          <DocumentFileUploadVerify
            onVerifyTarget={(target) => {
              setQuery(target);
              executeVerify(target);
            }}
          />
        )}

        {/* Mode 3: Camera / QR Scanner */}
        {mode === "CAMERA" && (
          <QrCameraScanner
            onScan={(decoded) => {
              setQuery(decoded);
              executeVerify(decoded);
            }}
          />
        )}

        {/* Verification Result Display */}
        {result && (
          <div className="animate-in fade-in-50 duration-300">
            {result.verified && result.document ? (
              <Card className="border-emerald-500/40 bg-emerald-50/10 dark:bg-emerald-950/10 shadow-lg">
                <CardHeader className="border-b border-emerald-500/20 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
                        <BadgeCheck className="size-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle2 className="size-3.5" /> 100% GENUINE & AUTHENTIC
                          </span>
                          <span className="text-xs text-muted-foreground font-mono">
                            Verified at {formatDate(result.verifiedAt)}
                          </span>
                        </div>
                        <CardTitle className="text-lg font-bold text-foreground mt-1">
                          {result.document.title}
                        </CardTitle>
                        <p className="font-serif text-xs text-muted-foreground font-medium">
                          {result.document.hindiTitle}
                        </p>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => setViewingDoc(result.document!)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 text-xs"
                    >
                      <FileCheck className="size-3.5" /> View Official Certificate
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-6 text-xs">
                  {/* Key Verification Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-lg border bg-card p-3">
                      <span className="text-muted-foreground block text-[11px]">Document Number</span>
                      <span className="font-mono font-bold text-sm text-foreground">{result.document.documentId}</span>
                    </div>
                    <div className="rounded-lg border bg-card p-3">
                      <span className="text-muted-foreground block text-[11px]">Certified Citizen</span>
                      <span className="font-bold text-sm text-foreground">{result.document.fullName}</span>
                    </div>
                    <div className="rounded-lg border bg-card p-3">
                      <span className="text-muted-foreground block text-[11px]">Issuing Date</span>
                      <span className="font-bold text-sm text-foreground">{formatDate(result.document.issueDate)}</span>
                    </div>
                    <div className="rounded-lg border bg-card p-3">
                      <span className="text-muted-foreground block text-[11px]">Validity Status</span>
                      <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                        {result.document.expiryDate ? `Valid till ${formatDate(result.document.expiryDate)}` : "Active & Permanent"}
                      </span>
                    </div>
                  </div>

                  {/* Issuing Authority & Attributes */}
                  <div className="rounded-lg border bg-card p-4 space-y-3">
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="font-bold uppercase tracking-wider text-muted-foreground text-[11px]">
                        Authority & Particulars
                      </span>
                      <span className="font-semibold text-primary">{result.document.issuingAuthority}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                      {result.document.fatherOrSpouseName && (
                        <div>
                          <span>Father / Spouse: </span>
                          <span className="font-semibold text-foreground">{result.document.fatherOrSpouseName}</span>
                        </div>
                      )}
                      {result.document.dateOfBirth && (
                        <div>
                          <span>Date of Birth: </span>
                          <span className="font-semibold text-foreground">{formatDate(result.document.dateOfBirth)}</span>
                        </div>
                      )}
                      <div>
                        <span>Gender: </span>
                        <span className="font-semibold text-foreground">{result.document.gender}</span>
                      </div>
                      {Object.entries(result.document.attributes || {}).map(([k, v]) => (
                        <div key={k}>
                          <span className="capitalize">{k.replace(/([A-Z])/g, " $1")}: </span>
                          <span className="font-semibold text-foreground">{String(v)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cryptographic Proof */}
                  <div className="rounded-lg border-2 border-dashed border-emerald-600/30 bg-emerald-500/5 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5">
                        <ShieldCheck className="size-4" /> Cryptographic Integrity Proof (SHA-256)
                      </span>
                      <button
                        type="button"
                        onClick={() => copyHash(result.document!.verificationHash)}
                        className="text-primary hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <Copy className="size-3" /> Copy Hash
                      </button>
                    </div>
                    <p className="font-mono text-xs text-foreground break-all bg-card p-2 rounded border">
                      {result.document.verificationHash}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Digital Signature: <span className="font-semibold text-foreground">{result.document.digitalSignature.signedBy}</span> · 
                      Algorithm: <span className="font-mono">{result.document.digitalSignature.algorithm}</span> · 
                      Serial: <span className="font-mono">{result.document.digitalSignature.certSerial}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-rose-500/40 bg-rose-50/10 dark:bg-rose-950/10">
                <CardContent className="p-6 text-center space-y-3">
                  <div className="flex size-14 items-center justify-center rounded-full bg-rose-500/20 text-rose-600 mx-auto">
                    <ShieldAlert className="size-8" />
                  </div>
                  <h3 className="text-lg font-bold text-rose-700 dark:text-rose-300">
                    Verification Failed / Document Not Found
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    {result.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Please ensure the Document Number or QR code belongs to a valid certificate issued via Sarvjan Saathi.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Informational Cards */}
        <div className="grid gap-4 sm:grid-cols-3 pt-4">
          <Card>
            <CardContent className="p-4 space-y-1.5">
              <span className="flex size-8 items-center justify-center rounded bg-primary/10 text-primary">
                <ShieldCheck className="size-4" />
              </span>
              <h4 className="font-bold text-sm">Tamper-Proof SHA-256</h4>
              <p className="text-xs text-muted-foreground">
                Every document is cryptographically hashed at issuance. Any alteration invalidates the digital seal.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-1.5">
              <span className="flex size-8 items-center justify-center rounded bg-emerald-600/10 text-emerald-600">
                <QrCode className="size-4" />
              </span>
              <h4 className="font-bold text-sm">Instant Scannable QR</h4>
              <p className="text-xs text-muted-foreground">
                Scan the QR code on any printed or digital certificate to immediately verify its status in real time.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-1.5">
              <span className="flex size-8 items-center justify-center rounded bg-amber-600/10 text-amber-600">
                <BadgeCheck className="size-4" />
              </span>
              <h4 className="font-bold text-sm">Legally Recognized</h4>
              <p className="text-xs text-muted-foreground">
                Digitally signed documents comply with Section 5 of the Information Technology Act 2000.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Official Certificate Modal */}
        <OfficialCertificateView
          document={viewingDoc}
          open={Boolean(viewingDoc)}
          onOpenChange={(op) => !op && setViewingDoc(null)}
        />
      </div>
    </PublicLayout>
  );
}
