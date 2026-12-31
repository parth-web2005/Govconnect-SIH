import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Clock,
  Coins,
  FileCheck2,
  FileText,
  Filter,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Search,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { SectionHeader } from "@/components/common/SectionHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/PageStates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FormAutoFiller } from "@/components/forms/FormAutoFiller";
import { ApplicationReceiptModal } from "@/components/forms/ApplicationReceiptModal";
import { governmentFormService } from "@/services";
import { useApi, useStoreVersion } from "@/hooks/usePlatform";
import type { FormCategory, FormSubmissionReceipt, IndianGovernmentForm } from "@/types";

export const Route = createFileRoute("/citizen/forms")({
  head: () => ({
    meta: [
      { title: "Indian Government Forms Portal — 1-Click Auto-Fill" },
      {
        name: "description",
        content:
          "Browse and easily fill Indian Government scheme and service application forms with instant 1-click GovLocker auto-fill.",
      },
    ],
  }),
  component: CitizenFormsPage,
});

const CATEGORY_TABS: { id: string; label: string; icon: typeof Landmark }[] = [
  { id: "ALL", label: "All Forms", icon: Landmark },
  { id: "STUDENT", label: "Student Window 🎓", icon: GraduationCap },
  { id: "TEENAGER", label: "Teenagers & Youth 🚀", icon: Users },
  { id: "WOMEN", label: "Girls & Women 🌸", icon: Users },
  { id: "SENIOR", label: "Senior Citizens 👴", icon: Home },
  { id: "JOBS", label: "Jobs & Employment 💼", icon: FileCheck2 },
  { id: "CENTRAL_SCHEME", label: "Central Schemes", icon: Landmark },
  { id: "CERTIFICATES", label: "State Certificates", icon: FileText },
  { id: "TRANSPORT", label: "Transport & Driving", icon: Truck },
];

function CitizenFormsPage() {
  const version = useStoreVersion();
  const formsApi = useApi(() => governmentFormService.list(), [version]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [genderFilter, setGenderFilter] = useState<"ALL" | "FEMALE" | "MALE">("ALL");
  const [activeForm, setActiveForm] = useState<IndianGovernmentForm | null>(null);
  const [latestReceipt, setLatestReceipt] = useState<FormSubmissionReceipt | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const forms = formsApi.data ?? [];

  const filteredForms = useMemo(() => {
    return forms.filter((form) => {
      const matchesQuery =
        !searchQuery ||
        form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (form.hindiTitle && form.hindiTitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
        form.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.ministry.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.description.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesCat = true;
      if (selectedCategory === "STUDENT") {
        matchesCat = form.category === "EDUCATION_STUDENTS" || form.formId.includes("SCHOLARSHIP");
      } else if (selectedCategory === "TEENAGER") {
        matchesCat = form.formId.includes("LEARNER") || form.formId.includes("SCHOLARSHIP") || form.category === "EDUCATION_STUDENTS";
      } else if (selectedCategory === "WOMEN") {
        matchesCat = form.title.toLowerCase().includes("woman") || form.title.toLowerCase().includes("ayushman") || form.formId.includes("PMAY") || form.formId.includes("AYUSHMAN");
      } else if (selectedCategory === "SENIOR") {
        matchesCat = form.category === "WELFARE_PENSION" || form.formId.includes("AYUSHMAN") || form.title.toLowerCase().includes("pension");
      } else if (selectedCategory === "JOBS") {
        matchesCat = form.formId.includes("PAN") || form.formId.includes("INCOME") || form.formId.includes("DOMICILE");
      } else if (selectedCategory !== "ALL") {
        matchesCat = form.category === selectedCategory;
      }

      const matchesGender =
        genderFilter === "ALL" ||
        (genderFilter === "FEMALE" && !form.title.toLowerCase().includes("farmer only")) ||
        genderFilter === "MALE";

      return matchesQuery && matchesCat && matchesGender;
    });
  }, [forms, searchQuery, selectedCategory, genderFilter]);

  const handleFormSubmitted = (receipt: FormSubmissionReceipt) => {
    setLatestReceipt(receipt);
    setShowReceiptModal(true);
    setActiveForm(null);
  };

  return (
    <AppShell role="CITIZEN" title="Government Forms Portal" breadcrumb={["Citizen", "GovForms"]}>
      {activeForm ? (
        <FormAutoFiller
          form={activeForm}
          onBack={() => setActiveForm(null)}
          onSubmitted={handleFormSubmitted}
        />
      ) : (
        <div className="space-y-6">
          <SectionHeader
            title="Indian Government Forms Portal"
            description="Apply for central and state government schemes, certificates, and welfare benefits. Use 1-Click GovLocker Auto-Fill to populate all verified demographic and income facts automatically."
          />

          {/* Search & Category Filter Bar */}
          <div className="space-y-3">
            <div className="relative max-w-md">
              <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search PM Kisan, Ayushman Bharat, PAN 49A, Passport, Income Cert..."
                className="pl-9 text-xs sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORY_TABS.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <Button
                      key={tab.id}
                      variant={selectedCategory === tab.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(tab.id)}
                      className="gap-1.5 text-xs h-8"
                    >
                      <Icon className="size-3.5" />
                      {tab.label}
                    </Button>
                  );
                })}
              </div>

              {/* Gender Filter */}
              <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-0.5 text-xs">
                <span className="px-2 font-semibold text-muted-foreground text-[11px]">Gender:</span>
                <button
                  type="button"
                  onClick={() => setGenderFilter("ALL")}
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${genderFilter === "ALL" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setGenderFilter("FEMALE")}
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${genderFilter === "FEMALE" ? "bg-emerald-700 text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Girls & Women
                </button>
                <button
                  type="button"
                  onClick={() => setGenderFilter("MALE")}
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${genderFilter === "MALE" ? "bg-slate-700 text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Male
                </button>
              </div>
            </div>
          </div>

          {formsApi.loading && <LoadingState rows={4} />}
          {formsApi.error && <ErrorState error={formsApi.error} onRetry={formsApi.reload} />}

          {!formsApi.loading && filteredForms.length === 0 && (
            <EmptyState
              title="No Government Forms Found"
              description={`No form matched "${searchQuery}". Please try another search keyword or category.`}
            />
          )}

          {/* Forms Directory Grid */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredForms.map((form) => (
              <Card key={form.formId} className="flex flex-col justify-between overflow-hidden transition-all hover:border-primary/40 hover:shadow-sm">
                <CardHeader className="space-y-2 pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {form.ministry}
                    </span>
                    <Badge variant="outline" className="border-primary/30 bg-primary/5 text-[10px] text-primary">
                      <Sparkles className="mr-1 size-3" /> 1-Click Auto-Fill
                    </Badge>
                  </div>

                  <div>
                    <CardTitle className="text-base font-bold text-foreground">{form.title}</CardTitle>
                    {form.hindiTitle && (
                      <p className="text-xs font-medium text-muted-foreground">{form.hindiTitle}</p>
                    )}
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">{form.description}</p>
                </CardHeader>

                <CardContent className="space-y-3 pt-0">
                  {/* Scheme Highlights */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="flex items-center gap-1 rounded bg-secondary/80 px-2 py-0.5 text-[11px]">
                      <Coins className="size-3 text-amber-500" />
                      <span>{form.feeAmount === 0 ? "Free" : `₹${form.feeAmount}`}</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-secondary/80 px-2 py-0.5 text-[11px]">
                      <Clock className="size-3 text-blue-500" />
                      <span>~{form.processingTimeDays} Days</span>
                    </div>
                  </div>

                  {/* Required Documents Tags */}
                  <div>
                    <span className="text-[10px] font-medium text-muted-foreground">Auto-linked Documents:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {form.requiredDocumentTypes.map((doc) => (
                        <span
                          key={doc}
                          className="rounded-xs border bg-card px-1.5 py-0.5 text-[10px] text-muted-foreground"
                        >
                          {doc.replace(/_/g, " ")}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button
                    onClick={() => setActiveForm(form)}
                    className="w-full gap-1.5 bg-primary/90 hover:bg-primary"
                  >
                    <Sparkles className="size-3.5 text-amber-300" /> Fill Form with GovLocker
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Submission Receipt Modal */}
      <ApplicationReceiptModal
        receipt={latestReceipt}
        open={showReceiptModal}
        onOpenChange={setShowReceiptModal}
      />
    </AppShell>
  );
}
