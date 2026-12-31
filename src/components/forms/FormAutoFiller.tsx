import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Clock,
  Coins,
  CreditCard,
  FileCheck2,
  FolderLock,
  Info,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { governmentFormService, governmentIdService } from "@/services";
import { useApi } from "@/hooks/usePlatform";
import { useAuth } from "@/context/AuthContext";
import { GovernmentPaymentModal } from "@/components/payments/GovernmentPaymentModal";
import type { FormSubmissionPayload, FormSubmissionReceipt, GovernmentChallan, IndianGovernmentForm } from "@/types";

interface FormAutoFillerProps {
  form: IndianGovernmentForm;
  onBack: () => void;
  onSubmitted: (receipt: FormSubmissionReceipt) => void;
}

export function FormAutoFiller({ form, onBack, onSubmitted }: FormAutoFillerProps) {
  const { session } = useAuth();
  const idsApi = useApi(() => governmentIdService.list());
  const storedIds = idsApi.data ?? [];

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [autoFilledFields, setAutoFilledFields] = useState<Record<string, string>>({});
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingApplicationId, setPendingApplicationId] = useState(() => `APP-IN-${Math.floor(100000 + Math.random() * 900000)}`);

  // Initialize form default values
  useEffect(() => {
    const initial: Record<string, string> = {};
    form.fields.forEach((field) => {
      initial[field.fieldId] = "";
    });
    setFormData(initial);
  }, [form]);

  // Pre-select matching documents from GovLocker
  useEffect(() => {
    if (storedIds.length > 0) {
      const matchingIds: string[] = [];
      form.requiredDocumentTypes.forEach((reqType) => {
        const found = storedIds.find((idItem) => idItem.idType === reqType);
        if (found) {
          matchingIds.push(found.id);
        }
      });
      setSelectedDocIds(matchingIds);
    }
  }, [storedIds, form.requiredDocumentTypes]);

  // 1-Click Auto-Fill Engine
  const handleAutoFill = () => {
    if (storedIds.length === 0) {
      toast.error("No GovLocker documents found to auto-fill from.");
      return;
    }

    const updatedData = { ...formData };
    const filledInfo: Record<string, string> = {};
    let count = 0;

    const aadhaar = storedIds.find((x) => x.idType === "AADHAAR");
    const pan = storedIds.find((x) => x.idType === "PAN");
    const dl = storedIds.find((x) => x.idType === "DRIVING_LICENSE");
    const income = storedIds.find((x) => x.idType === "INCOME_CERT");
    const domicile = storedIds.find((x) => x.idType === "DOMICILE_CERT");
    const marksheet = storedIds.find((x) => x.idType === "MARKSHEET");
    const ration = storedIds.find((x) => x.idType === "RATION_CARD");

    form.fields.forEach((field) => {
      const id = field.fieldId.toLowerCase();

      // Check specific autoFillSource first
      if (field.autoFillSource) {
        const targetDoc = storedIds.find((x) => x.idType === field.autoFillSource?.idType);
        if (targetDoc) {
          const key = field.autoFillSource.fieldKey;
          let val = (targetDoc as unknown as Record<string, unknown>)[key] || targetDoc.attributes?.[key];
          if (val !== undefined && val !== null && String(val).trim()) {
            updatedData[field.fieldId] = String(val);
            filledInfo[field.fieldId] = targetDoc.title;
            count++;
            return;
          }
        }
      }

      // Smart semantic heuristics if not explicitly mapped
      if (id.includes("aadhaar") && aadhaar) {
        updatedData[field.fieldId] = aadhaar.idNumber;
        filledInfo[field.fieldId] = "Aadhaar Card";
        count++;
      } else if ((id.includes("pan") || id === "pannumber") && pan) {
        updatedData[field.fieldId] = pan.idNumber;
        filledInfo[field.fieldId] = "PAN Card";
        count++;
      } else if ((id.includes("name") || id.includes("applicant") || id.includes("farmer") || id.includes("student")) && !id.includes("father") && !id.includes("college") && !id.includes("course") && (aadhaar?.fullName || session?.user?.name)) {
        updatedData[field.fieldId] = aadhaar?.fullName || session?.user?.name || "";
        filledInfo[field.fieldId] = aadhaar ? "Aadhaar Card" : "Verified Identity";
        count++;
      } else if ((id.includes("father") || id.includes("spouse") || id.includes("guardian")) && (aadhaar?.fatherOrSpouseName || pan?.fatherOrSpouseName || (session?.user as any)?.fatherOrSpouseName)) {
        updatedData[field.fieldId] = aadhaar?.fatherOrSpouseName || pan?.fatherOrSpouseName || (session?.user as any)?.fatherOrSpouseName || "";
        filledInfo[field.fieldId] = aadhaar ? "Aadhaar Card" : "Family Record";
        count++;
      } else if ((id.includes("dob") || id.includes("dateofbirth") || id.includes("birth")) && (aadhaar?.dateOfBirth || (session?.user as any)?.dateOfBirth)) {
        updatedData[field.fieldId] = aadhaar?.dateOfBirth || (session?.user as any)?.dateOfBirth || "";
        filledInfo[field.fieldId] = aadhaar ? "Aadhaar Card" : "Birth Records";
        count++;
      } else if (id.includes("gender") && (aadhaar?.gender || session?.user?.gender)) {
        updatedData[field.fieldId] = aadhaar?.gender || session?.user?.gender || "MALE";
        filledInfo[field.fieldId] = aadhaar ? "Aadhaar Card" : "Identity Profile";
        count++;
      } else if ((id.includes("mobile") || id.includes("phone")) && (aadhaar?.attributes?.mobile || session?.user?.mobile)) {
        const rawMob = aadhaar?.attributes?.mobile || session?.user?.mobile || "";
        updatedData[field.fieldId] = String(rawMob).replace("+91 ", "").trim();
        filledInfo[field.fieldId] = aadhaar ? "Aadhaar Card" : "Verified Mobile";
        count++;
      } else if (id.includes("email") && (aadhaar?.attributes?.email || session?.user?.email)) {
        updatedData[field.fieldId] = String(aadhaar?.attributes?.email || session?.user?.email || "");
        filledInfo[field.fieldId] = aadhaar ? "Aadhaar Card" : "Verified Email";
        count++;
      } else if ((id.includes("address") || id.includes("residence")) && aadhaar?.attributes?.address) {
        updatedData[field.fieldId] = `${aadhaar.attributes.address}, ${aadhaar.attributes.district || ""}, ${aadhaar.attributes.state || ""}`;
        filledInfo[field.fieldId] = "Aadhaar Card";
        count++;
      } else if (id.includes("district") && aadhaar?.attributes?.district) {
        updatedData[field.fieldId] = String(aadhaar.attributes.district);
        filledInfo[field.fieldId] = "Aadhaar Card";
        count++;
      } else if (id.includes("state") && aadhaar?.attributes?.state) {
        updatedData[field.fieldId] = String(aadhaar.attributes.state);
        filledInfo[field.fieldId] = "Aadhaar Card";
        count++;
      } else if ((id.includes("pincode") || id.includes("pin")) && aadhaar?.attributes?.pincode) {
        updatedData[field.fieldId] = String(aadhaar.attributes.pincode);
        filledInfo[field.fieldId] = "Aadhaar Card";
        count++;
      } else if ((id.includes("income") || id.includes("annualincome")) && income?.attributes?.annualIncome) {
        updatedData[field.fieldId] = String(income.attributes.annualIncome);
        filledInfo[field.fieldId] = "Income Certificate";
        count++;
      } else if ((id.includes("ration") || id.includes("nfsa")) && ration) {
        updatedData[field.fieldId] = ration.idNumber;
        filledInfo[field.fieldId] = "Ration Card";
        count++;
      } else if ((id.includes("blood") || id.includes("bloodgroup")) && dl?.attributes?.bloodGroup) {
        updatedData[field.fieldId] = String(dl.attributes.bloodGroup);
        filledInfo[field.fieldId] = "Driving Licence";
        count++;
      } else if ((id.includes("roll") || id.includes("previouspercentage")) && marksheet) {
        if (id.includes("roll") && marksheet.attributes?.rollNo) {
          updatedData[field.fieldId] = String(marksheet.attributes.rollNo);
          filledInfo[field.fieldId] = "Class 12 Marksheet";
          count++;
        } else if (id.includes("percentage") && marksheet.attributes?.percentage) {
          updatedData[field.fieldId] = String(marksheet.attributes.percentage);
          filledInfo[field.fieldId] = "Class 12 Marksheet";
          count++;
        }
      }
    });

    setFormData(updatedData);
    setAutoFilledFields(filledInfo);
    toast.success(`Auto-filled ${count} fields directly from your verified GovLocker!`);
  };

  const handleFieldChange = (fieldId: string, value: string) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const payableFee = form.feeAmount > 0 ? form.feeAmount : 50;
  const citizenName =
    (formData.fullName as string) ||
    (formData.applicantName as string) ||
    (formData.studentName as string) ||
    (formData.farmerName as string) ||
    session?.user?.name ||
    "Citizen";
  const citizenId = session?.user?.citizenId || "CIT-10492";
  const citizenMobile =
    session?.user?.mobile ||
    (formData.mobile as string) ||
    (formData.mobileNumber as string) ||
    "+91 98765 43210";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!declarationAccepted) {
      toast.error("Please confirm and accept the citizen self-declaration before proceeding to payment.");
      return;
    }

    for (const field of form.fields) {
      if (field.required && !formData[field.fieldId]?.trim()) {
        toast.error(`Please fill required field: ${field.label}`);
        return;
      }
    }

    setPendingApplicationId(`APP-IN-${Math.floor(100000 + Math.random() * 900000)}`);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async (challan: GovernmentChallan) => {
    setShowPaymentModal(false);
    setSubmitting(true);

    try {
      const payload: FormSubmissionPayload = {
        formId: form.formId,
        citizenId: citizenId,
        formData: {
          ...formData,
          treasuryGrn: challan.grn,
          treasuryCin: challan.cin,
          treasuryPaymentStatus: "PAID",
          treasuryPaymentMode: challan.paymentMode,
          feesPaid: String(challan.amount),
        },
        attachedDocumentIds: selectedDocIds,
        reusedAttributes: Object.keys(autoFilledFields),
      };

      const receipt = await governmentFormService.submit(form.formId, payload);
      receipt.feesPaid = challan.amount;
      toast.success(`Application & Payment submitted successfully! Tracking ID: ${receipt.applicationId}`);
      onSubmitted(receipt);
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit form after payment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="size-4" /> Back to Services Directory
        </Button>
        <Badge variant="outline" className="text-xs">
          GovConnect Smart Form Engine
        </Badge>
      </div>

      {/* Form Header Card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 via-background to-card">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {form.ministry} · {form.department}
              </p>
              <CardTitle className="text-xl font-bold text-foreground">{form.title}</CardTitle>
              {form.hindiTitle && (
                <p className="text-sm font-medium text-muted-foreground">{form.hindiTitle}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-md border bg-card px-2.5 py-1 text-xs">
                <Coins className="size-3.5 text-amber-500" />
                <span>{form.feeAmount === 0 ? "Free of Charge" : `Fee: ₹${form.feeAmount}`}</span>
              </div>
              <div className="flex items-center gap-1 rounded-md border bg-card px-2.5 py-1 text-xs">
                <Clock className="size-3.5 text-blue-500" />
                <span>~{form.processingTimeDays} Days Processing</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">{form.description}</p>
        </CardHeader>

        {/* 1-Click Auto-Fill Bar */}
        <CardContent className="border-t bg-muted/30 pt-4">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className="size-4 text-amber-500 shrink-0" />
              <span className="text-muted-foreground">
                Skip typing! Populate applicant data directly from your verified Aadhaar, PAN & certificates.
              </span>
            </div>
            <Button
              type="button"
              onClick={handleAutoFill}
              className="gap-2 bg-gradient-to-r from-primary to-blue-700 text-xs font-semibold shadow-xs"
            >
              <Sparkles className="size-3.5" /> ⚡ 1-Click Auto-Fill from GovLocker
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Form Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Application Fields</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {form.fields.map((field) => {
                const autoFilledFrom = autoFilledFields[field.fieldId];
                return (
                  <div
                    key={field.fieldId}
                    className={field.type === "textarea" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}
                  >
                    <div className="flex items-center justify-between">
                      <Label htmlFor={field.fieldId} className="text-xs font-medium">
                        {field.label} {field.required && <span className="text-destructive">*</span>}
                      </Label>
                      {autoFilledFrom && (
                        <Badge
                          variant="outline"
                          className="border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-700 dark:text-emerald-400"
                        >
                          <BadgeCheck className="mr-1 size-3" /> Auto-filled ({autoFilledFrom})
                        </Badge>
                      )}
                    </div>

                    {field.type === "select" ? (
                      <Select
                        value={formData[field.fieldId] || ""}
                        onValueChange={(val) => handleFieldChange(field.fieldId, val)}
                      >
                        <SelectTrigger id={field.fieldId} className="text-xs">
                          <SelectValue placeholder="Select an option" />
                        </SelectTrigger>
                        <SelectContent>
                          {(field.options || []).map((opt) => (
                            <SelectItem key={opt} value={opt} className="text-xs">
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : field.type === "textarea" ? (
                      <Textarea
                        id={field.fieldId}
                        value={formData[field.fieldId] || ""}
                        onChange={(e) => handleFieldChange(field.fieldId, e.target.value)}
                        placeholder={field.placeholder}
                        rows={2}
                        className="text-xs"
                        required={field.required}
                      />
                    ) : (
                      <Input
                        id={field.fieldId}
                        type={field.type}
                        value={formData[field.fieldId] || ""}
                        onChange={(e) => handleFieldChange(field.fieldId, e.target.value)}
                        placeholder={field.placeholder}
                        className="text-xs"
                        required={field.required}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Required Documents Selector from GovLocker */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FolderLock className="size-4 text-primary" /> Required Supporting Documents from GovLocker
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">
              GovConnect automatically connects to your GovLocker to attach required documents. No manual scanning or uploading required!
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {form.requiredDocumentTypes.map((docType) => {
                const matchedId = storedIds.find((item) => item.idType === docType);
                const isSelected = matchedId ? selectedDocIds.includes(matchedId.id) : false;

                return (
                  <div
                    key={docType}
                    className="flex items-start gap-3 rounded-lg border p-3 text-xs transition-colors hover:bg-muted/20"
                  >
                    <Checkbox
                      id={`doc-${docType}`}
                      checked={isSelected}
                      disabled={!matchedId}
                      onCheckedChange={(checked) => {
                        if (!matchedId) return;
                        setSelectedDocIds((prev) =>
                          checked ? [...prev, matchedId.id] : prev.filter((x) => x !== matchedId.id),
                        );
                      }}
                    />
                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor={`doc-${docType}`}
                          className="cursor-pointer font-medium text-foreground"
                        >
                          {matchedId ? matchedId.title : `${docType.replace(/_/g, " ")} (Not Found in Locker)`}
                        </Label>
                        {matchedId ? (
                          <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-600">
                            <Check className="mr-1 size-3" /> Available
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">
                            Missing
                          </Badge>
                        )}
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        {matchedId
                          ? `Document No: ${matchedId.idNumber} · Verified by ${matchedId.issuingAuthority}`
                          : "Please add this document in your GovLocker to reuse."}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Citizen Consent & Self-Declaration */}
        <Card className="border-emerald-500/30 bg-emerald-50/20 dark:bg-emerald-950/10">
          <CardContent className="space-y-3 pt-5">
            <div className="flex items-start gap-3">
              <Checkbox
                id="declaration"
                checked={declarationAccepted}
                onCheckedChange={(c) => setDeclarationAccepted(Boolean(c))}
              />
              <Label htmlFor="declaration" className="cursor-pointer text-xs font-normal leading-relaxed">
                <span className="font-semibold text-foreground">Citizen Self-Declaration & e-Consent:</span> I hereby
                declare that all information provided above is true to the best of my knowledge. I authorize
                GovConnect and {form.department} to verify my credentials and reused documents with respective issuing
                authorities under the Digital Personal Data Protection (DPDP) Act.
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onBack}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={submitting || !declarationAccepted}
            className="w-full sm:w-auto gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 px-5 shadow-sm"
          >
            <CreditCard className="size-4" />
            {submitting
              ? "Submitting Application..."
              : form.feeAmount > 0
              ? `Proceed to Payment (₹${payableFee.toFixed(2)}) & Submit`
              : `Proceed to Payment (₹50.00 Statutory Fee) & Submit`}
          </Button>
        </div>
      </form>

      {/* Ultra-Realistic e-GRAS Cyber Treasury Payment Gateway Modal */}
      <GovernmentPaymentModal
        open={showPaymentModal}
        onOpenChange={setShowPaymentModal}
        serviceTitle={form.title}
        departmentName={form.department}
        ministryName={form.ministry}
        amount={payableFee}
        citizenName={citizenName}
        citizenId={citizenId}
        citizenMobile={citizenMobile}
        applicationId={pendingApplicationId}
        formId={form.formId}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
