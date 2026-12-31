import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Award,
  CreditCard,
  Download,
  Eye,
  FileCheck,
  FileText,
  FileUp,
  FolderLock,
  HardDrive,
  Image as ImageIcon,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatCard } from "@/components/common/StatCard";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { IdCardVisualizer } from "@/components/locker/IdCardVisualizer";
import { AddIdModal } from "@/components/locker/AddIdModal";
import { CreateDocumentModal } from "@/components/locker/CreateDocumentModal";
import { OfficialCertificateView } from "@/components/locker/OfficialCertificateView";
import { UploadDocumentModal } from "@/components/locker/UploadDocumentModal";
import { DocumentPreviewModal } from "@/components/locker/DocumentPreviewModal";
import { governmentIdService, digiLockerService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import type { GovernmentId, GeneratedDocumentReceipt, DigiLockerDocument } from "@/types";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/citizen/locker")({
  head: () => ({
    meta: [
      { title: "GovLocker & DigiLocker Drive — Sarvjan Saathi" },
      {
        name: "description",
        content: "Store, manage, upload, and cryptographically verify all your Indian Government IDs, marksheets, and certificates with SHA-256 authenticity.",
      },
    ],
  }),
  component: CitizenLockerPage,
});

function CitizenLockerPage() {
  const version = useStoreVersion();
  const idsApi = useApi(() => governmentIdService.list(), [version]);
  const uploadedDocsApi = useApi(() => digiLockerService.list(), [version]);

  const [activeTab, setActiveTab] = useState<"ISSUED" | "DRIVE">("ISSUED");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [driveCategory, setDriveCategory] = useState<string>("ALL");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [viewingDoc, setViewingDoc] = useState<GeneratedDocumentReceipt | null>(null);
  const [viewingUploadedDoc, setViewingUploadedDoc] = useState<DigiLockerDocument | null>(null);

  const ids = idsApi.data ?? [];
  const uploadedDocs = uploadedDocsApi.data ?? [];

  const verifiedCount = ids.filter((x) => x.verificationStatus === "VERIFIED").length;

  // Calculate storage usage
  const totalUploadedSize = uploadedDocs.reduce((acc, d) => acc + (d.fileSize || 0), 0);
  const usedMB = (totalUploadedSize / (1024 * 1024)).toFixed(2);
  const percentUsed = Math.min(100, Math.max(0.3, (totalUploadedSize / (1024 * 1024 * 1024)) * 100));

  const filteredIds = useMemo(() => {
    return ids.filter((item) => {
      const matchesQuery =
        !searchQuery ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.idNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.issuingAuthority.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat =
        selectedCategory === "ALL" ||
        item.category === selectedCategory ||
        (selectedCategory === "IDENTITY" && (item.category === "IDENTITY" || item.category === "ELECTORAL" || item.category === "TRAVEL")) ||
        (selectedCategory === "FINANCE_DRIVING" && (item.category === "TAX" || item.category === "DRIVING" || item.category === "VEHICLE"));

      return matchesQuery && matchesCat;
    });
  }, [ids, searchQuery, selectedCategory]);

  const filteredUploadedDocs = useMemo(() => {
    return uploadedDocs.filter((item) => {
      const matchesQuery =
        !searchQuery ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.issuingAuthority.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat = driveCategory === "ALL" || item.category === driveCategory;

      return matchesQuery && matchesCat;
    });
  }, [uploadedDocs, searchQuery, driveCategory]);

  const handleDelete = async (id: string) => {
    try {
      await governmentIdService.delete(id);
      toast.success("Document removed from GovLocker.");
      idsApi.reload();
    } catch {
      toast.error("Failed to delete document.");
    }
  };

  const handleDeleteUploadedDoc = async (id: string) => {
    try {
      await digiLockerService.delete(id);
      toast.success("Document removed from DigiLocker Drive.");
      uploadedDocsApi.reload();
    } catch {
      toast.error("Failed to delete document.");
    }
  };

  const handleIdAdded = async (newId: GovernmentId) => {
    try {
      await governmentIdService.create(newId);
      idsApi.reload();
    } catch {
      toast.error("Failed to save new ID.");
    }
  };

  const handleDocumentCreated = (receipt: GeneratedDocumentReceipt) => {
    setViewingDoc(receipt);
    idsApi.reload();
  };

  const handleDocumentUploaded = (doc: DigiLockerDocument) => {
    uploadedDocsApi.reload();
    setActiveTab("DRIVE");
    setViewingUploadedDoc(doc);
  };

  return (
    <AppShell role="CITIZEN" title="GovLocker & DigiLocker Drive" breadcrumb={["Citizen", "GovLocker"]}>
      <div className="space-y-6">
        <SectionHeader
          title="GovLocker & DigiLocker Sovereign Vault"
          description="Your secure, unified vault for official Indian Government IDs, marksheets, certificates, and personal uploads. Stored data is verified with SHA-256 cryptographic signatures and instantly usable for 1-click form auto-fill."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" className="gap-1.5 text-xs">
                <Link to="/verify">
                  <ShieldCheck className="size-3.5 text-emerald-600" /> Verify Portal
                </Link>
              </Button>
              <Button asChild variant="outline" className="gap-1.5 text-xs">
                <Link to="/citizen/forms">
                  <Sparkles className="size-3.5 text-amber-500" /> Auto-Fill Forms
                </Link>
              </Button>
              <Button
                onClick={() => setIsUploadModalOpen(true)}
                className="gap-1.5 bg-primary text-white text-xs hover:bg-primary/90"
              >
                <FileUp className="size-3.5" /> Upload to DigiLocker
              </Button>
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                variant="outline"
                className="gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs"
              >
                <FileCheck className="size-3.5 text-emerald-600" /> Issue New Document
              </Button>
              <Button onClick={() => setIsAddModalOpen(true)} variant="outline" className="gap-1.5 text-xs">
                <Plus className="size-3.5" /> Add Existing ID
              </Button>
            </div>
          }
        />

        {/* Stats Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Issued Government IDs" value={ids.length} icon={FolderLock} />
          <StatCard
            label="DigiLocker Uploads"
            value={uploadedDocs.length}
            icon={HardDrive}
            tone="info"
          />
          <StatCard
            label="Cryptographic Proofs"
            value={`${verifiedCount + uploadedDocs.length} Verified`}
            icon={ShieldCheck}
            tone="success"
          />
          <StatCard
            label="Storage Used"
            value={`${usedMB} MB / 1 GB`}
            icon={Award}
            tone="accent"
          />
        </div>

        {/* Main Tab Switcher: Issued IDs vs DigiLocker Drive */}
        <div className="flex border-b border-border/60">
          <button
            type="button"
            onClick={() => setActiveTab("ISSUED")}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === "ISSUED"
                ? "border-primary text-primary bg-primary/5"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
            }`}
          >
            <FolderLock className="size-4" />
            <span>Official Issued Documents</span>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary font-bold">
              {ids.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("DRIVE")}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === "DRIVE"
                ? "border-emerald-600 text-emerald-600 bg-emerald-500/5"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
            }`}
          >
            <HardDrive className="size-4" />
            <span>DigiLocker Drive (Uploaded Files)</span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-400 font-bold">
              {uploadedDocs.length}
            </span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === "ISSUED"
                  ? "Search by ID name, card number, or authority..."
                  : "Search uploaded files, marksheets, certificates..."
              }
              className="pl-9 text-xs"
            />
          </div>

          {activeTab === "ISSUED" ? (
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "ALL", label: "All IDs" },
                { id: "IDENTITY", label: "Identity & Travel" },
                { id: "FINANCE_DRIVING", label: "Tax & Driving" },
                { id: "CERTIFICATE", label: "Certificates" },
                { id: "EDUCATION", label: "Education" },
                { id: "WELFARE", label: "Welfare" },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  variant={selectedCategory === tab.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(tab.id)}
                  className="text-xs"
                >
                  {tab.label}
                </Button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "ALL", label: "All Files" },
                { id: "EDUCATION", label: "Education" },
                { id: "CERTIFICATE", label: "Certificates" },
                { id: "IDENTITY", label: "Identity" },
                { id: "MEDICAL", label: "Medical" },
                { id: "FINANCE", label: "Finance" },
                { id: "OTHER", label: "Other" },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  variant={driveCategory === tab.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDriveCategory(tab.id)}
                  className="text-xs"
                >
                  {tab.label}
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* TAB 1: ISSUED DOCUMENTS */}
        {activeTab === "ISSUED" && (
          <div className="space-y-6">
            {idsApi.loading && <LoadingState rows={4} />}
            {idsApi.error && <ErrorState error={idsApi.error} onRetry={idsApi.reload} />}

            {!idsApi.loading && filteredIds.length === 0 && (
              <EmptyState
                title="No Government IDs Found"
                description={
                  searchQuery
                    ? `No ID matched "${searchQuery}". Try a different search term.`
                    : "No government IDs added in this category yet. Click 'Add Existing ID' or 'Create & Issue Document'."
                }
                action={
                  <Button onClick={() => setIsAddModalOpen(true)} size="sm">
                    Add First ID
                  </Button>
                }
              />
            )}

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-2">
              {filteredIds.map((item) => (
                <IdCardVisualizer key={item.id} idItem={item} onDelete={handleDelete} />
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: DIGILOCKER DRIVE (UPLOADED FILES) */}
        {activeTab === "DRIVE" && (
          <div className="space-y-6">
            {/* Storage Quota Header */}
            <Card className="border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 via-card to-background">
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                      <HardDrive className="size-4 text-emerald-600" />
                      DigiLocker Sovereign Cloud Storage
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Upload your marksheets, caste certificates, driving licenses, and degree certificates.
                      Every file is stamped with an immutable SHA-256 cryptographic hash and digital self-attestation.
                    </p>
                  </div>
                  <Button
                    onClick={() => setIsUploadModalOpen(true)}
                    size="sm"
                    className="bg-primary text-white text-xs gap-1.5 shrink-0"
                  >
                    <FileUp className="size-3.5" /> Upload New File
                  </Button>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground font-medium">Storage Quota</span>
                    <span className="font-mono font-semibold text-foreground">
                      {usedMB} MB used of 1,024 MB ({percentUsed.toFixed(1)}%)
                    </span>
                  </div>
                  <Progress value={percentUsed} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Uploaded Docs Grid */}
            {uploadedDocsApi.loading && <LoadingState rows={3} />}
            {uploadedDocsApi.error && (
              <ErrorState error={uploadedDocsApi.error} onRetry={uploadedDocsApi.reload} />
            )}

            {!uploadedDocsApi.loading && filteredUploadedDocs.length === 0 && (
              <EmptyState
                title="No Uploaded Documents Found"
                description={
                  searchQuery
                    ? `No document matched "${searchQuery}". Try a different search query.`
                    : "Your DigiLocker Drive is empty in this category. Click 'Upload to DigiLocker' to upload your marksheets, degrees, and certificates."
                }
                action={
                  <Button onClick={() => setIsUploadModalOpen(true)} size="sm" className="gap-1.5">
                    <FileUp className="size-3.5" /> Upload First Document
                  </Button>
                }
              />
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredUploadedDocs.map((doc) => {
                const isImg = doc.fileType?.startsWith("image/");
                return (
                  <Card
                    key={doc.id}
                    className="flex flex-col justify-between border hover:border-primary/40 transition-colors shadow-xs"
                  >
                    <CardHeader className="pb-3 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                          {isImg ? <ImageIcon className="size-5" /> : <FileText className="size-5" />}
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                            {doc.category}
                          </span>
                        </div>
                      </div>

                      <div>
                        <CardTitle className="text-sm font-bold text-foreground line-clamp-1">
                          {doc.title}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {doc.fileName}
                        </p>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3 pt-0 text-xs">
                      <div className="rounded-md border bg-muted/30 p-2.5 space-y-1 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Issuing Body:</span>
                          <span className="font-semibold truncate max-w-[140px]">{doc.issuingAuthority}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Size / Format:</span>
                          <span className="font-mono">{(doc.fileSize / 1024).toFixed(1)} KB · {isImg ? "IMG" : "PDF"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Uploaded:</span>
                          <span>{formatDate(doc.uploadedAt)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t">
                          <span className="text-muted-foreground">Integrity:</span>
                          <span className="font-mono text-[10px] text-emerald-600 font-semibold truncate max-w-[150px]">
                            {doc.sha256Hash.slice(0, 18)}...
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingUploadedDoc(doc)}
                          className="text-xs h-8 gap-1"
                        >
                          <Eye className="size-3.5 text-primary" /> View & Print
                        </Button>

                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="text-xs h-8 gap-1 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                        >
                          <Link to="/verify" search={{ id: doc.id }}>
                            <ShieldCheck className="size-3.5 text-emerald-600" /> Verify Hash
                          </Link>
                        </Button>
                      </div>

                      <div className="flex items-center justify-between border-t pt-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1 text-emerald-600 font-medium">
                          <ShieldCheck className="size-3" /> e-Signed (Self-Attested)
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUploadedDoc(doc.id)}
                          className="h-6 px-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-3 mr-1" /> Remove
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <UploadDocumentModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
        onDocumentUploaded={handleDocumentUploaded}
      />

      <DocumentPreviewModal
        document={viewingUploadedDoc}
        open={Boolean(viewingUploadedDoc)}
        onOpenChange={(op) => !op && setViewingUploadedDoc(null)}
      />

      <AddIdModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onIdAdded={handleIdAdded}
      />

      <CreateDocumentModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onDocumentCreated={handleDocumentCreated}
      />

      <OfficialCertificateView
        document={viewingDoc}
        open={Boolean(viewingDoc)}
        onOpenChange={(op) => !op && setViewingDoc(null)}
      />
    </AppShell>
  );
}
