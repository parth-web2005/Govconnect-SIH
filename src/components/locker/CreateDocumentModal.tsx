import { useState } from "react";
import { Check, FileCheck, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { documentService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import type { CreatableDocumentType, CreateDocumentRequest, GeneratedDocumentReceipt } from "@/types";

interface CreateDocumentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDocumentCreated: (receipt: GeneratedDocumentReceipt) => void;
  defaultCitizen?: {
    name: string;
    fatherName?: string;
    dob?: string;
    gender?: "MALE" | "FEMALE" | "OTHER";
    district?: string;
    state?: string;
  };
}

const DOC_TYPES: { id: CreatableDocumentType; label: string; authority: string; category: string }[] = [
  {
    id: "DOMICILE_CERT",
    label: "Domicile & Residence Certificate (निवास प्रमाण पत्र)",
    authority: "Sub-Divisional Magistrate, Revenue Department",
    category: "Certificate",
  },
  {
    id: "INCOME_CERT",
    label: "Annual Family Income Certificate (आय प्रमाण पत्र)",
    authority: "Tehsildar, Revenue & Land Reforms Department",
    category: "Certificate",
  },
  {
    id: "STUDENT_ID",
    label: "Student Concession & Identity Pass (विद्यार्थी रियायती पास)",
    authority: "Department of Higher & Technical Education",
    category: "Education",
  },
  {
    id: "SKILL_CERT",
    label: "National Skill Qualification (PMKVY) Certificate (कौशल प्रमाण पत्र)",
    authority: "National Skill Development Corporation (NSDC)",
    category: "Youth & Skill",
  },
  {
    id: "SENIOR_CARD",
    label: "Senior Citizen Healthcare & Welfare Card (वरिष्ठ नागरिक कार्ड)",
    authority: "Ministry of Social Justice & Empowerment",
    category: "Senior Welfare",
  },
  {
    id: "EMPLOYMENT_CARD",
    label: "National Career Service (NCS) Job-Seeker Card (रोजगार कार्ड)",
    authority: "Ministry of Labour and Employment",
    category: "Employment",
  },
  {
    id: "WOMEN_BENEFICIARY",
    label: "Women Empowerment Beneficiary Card (महिला कल्याण पत्र)",
    authority: "Ministry of Women and Child Development",
    category: "Women Welfare",
  },
  {
    id: "CASTE_CERT",
    label: "Caste / Category Certificate (जाति प्रमाण पत्र)",
    authority: "Competent Revenue Authority",
    category: "Certificate",
  },
];

export function CreateDocumentModal({
  open,
  onOpenChange,
  onDocumentCreated,
  defaultCitizen,
}: CreateDocumentModalProps) {
  const { session } = useAuth();
  const [docType, setDocType] = useState<CreatableDocumentType>("DOMICILE_CERT");
  const [fullName, setFullName] = useState(session?.user?.name || defaultCitizen?.name || "Naman Jangir");
  const [fatherName, setFatherName] = useState(defaultCitizen?.fatherName || "Ramesh Jangir");
  const [dob, setDob] = useState(defaultCitizen?.dob || "2003-04-18");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHER">(defaultCitizen?.gender || "MALE");
  const [district, setDistrict] = useState(defaultCitizen?.district || "Pune");
  const [state, setState] = useState(defaultCitizen?.state || "Maharashtra");
  const [address, setAddress] = useState("14, Shivaji Nagar, Ward 7");

  // Specific custom fields depending on document type
  const [annualIncome, setAnnualIncome] = useState("240000");
  const [residenceYears, setResidenceYears] = useState("21");
  const [institutionName, setInstitutionName] = useState("Pune Institute of Computer Technology");
  const [courseName, setCourseName] = useState("B.Tech Computer Engineering");
  const [skillTrade, setSkillTrade] = useState("Cloud Computing & AI Specialist");
  const [qualification, setQualification] = useState("Graduate / Bachelor's Degree");
  const [submitting, setSubmitting] = useState(false);

  const activeDocConfig = DOC_TYPES.find((d) => d.id === docType) || DOC_TYPES[0]!;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const attributes: Record<string, string | number> = {};
    if (docType === "INCOME_CERT") {
      attributes["annualIncome"] = `₹${Number(annualIncome).toLocaleString("en-IN")}`;
      attributes["incomeSource"] = "Salaried / Employment";
    } else if (docType === "DOMICILE_CERT") {
      attributes["residenceYears"] = `${residenceYears} Years (Since Birth)`;
    } else if (docType === "STUDENT_ID") {
      attributes["institutionName"] = institutionName;
      attributes["courseName"] = courseName;
      attributes["concessionType"] = "Metro & State Transport (75% Discount)";
    } else if (docType === "SKILL_CERT") {
      attributes["skillTrade"] = skillTrade;
      attributes["nsdcLevel"] = "NSQF Level 5 (Certified)";
    } else if (docType === "SENIOR_CARD") {
      attributes["healthBenefit"] = "Ayushman Bharat PM-JAY Cashless (₹5 Lakh Cover)";
      attributes["age"] = "62 Years";
    } else if (docType === "EMPLOYMENT_CARD") {
      attributes["qualification"] = qualification;
      attributes["ncsRegistrationNo"] = `NCS-${Math.floor(1000000 + Math.random() * 9000000)}`;
    } else if (docType === "WOMEN_BENEFICIARY") {
      attributes["schemeName"] = "Mukhyamantri Mahila Samman & DBT Assistance";
      attributes["benefitAmount"] = "₹1,250 / Month";
    }

    const payload: CreateDocumentRequest = {
      documentType: docType,
      fullName: fullName.trim(),
      fatherOrSpouseName: fatherName.trim() || undefined,
      dateOfBirth: dob,
      gender,
      address,
      district,
      state,
      issuingAuthority: activeDocConfig.authority,
      attributes,
    };

    try {
      const receipt = await documentService.create(payload);
      toast.success(`${receipt.title} generated, authenticated and digitally signed!`);
      onDocumentCreated(receipt);
      onOpenChange(false);
    } catch (err) {
      toast.error("Failed to generate document.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleCreate} className="space-y-4">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
                <FileCheck className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-foreground">
                  Create & Issue Official Government Document
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Generate verified, digitally signed certificates with SHA-256 cryptographic hash and scannable QR code.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 text-xs">
            {/* Select Document Type */}
            <div>
              <Label htmlFor="doc-type" className="font-semibold text-xs">
                Select Document to Generate *
              </Label>
              <Select value={docType} onValueChange={(v) => setDocType(v as CreatableDocumentType)}>
                <SelectTrigger id="doc-type" className="mt-1.5 w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map((dt) => (
                    <SelectItem key={dt.id} value={dt.id} className="text-xs">
                      {dt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground mt-1">
                Issuing Authority: <span className="font-semibold text-primary">{activeDocConfig.authority}</span>
              </p>
            </div>

            {/* Beneficiary Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="doc-name" className="text-xs">
                  Full Name (as per Official Records) *
                </Label>
                <Input
                  id="doc-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 text-xs"
                  required
                />
              </div>

              <div>
                <Label htmlFor="doc-father" className="text-xs">
                  Father / Guardian / Spouse Name
                </Label>
                <Input
                  id="doc-father"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="mt-1.5 text-xs"
                />
              </div>

              <div>
                <Label htmlFor="doc-dob" className="text-xs">
                  Date of Birth *
                </Label>
                <Input
                  id="doc-dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="mt-1.5 text-xs"
                  required
                />
              </div>

              <div>
                <Label htmlFor="doc-gender" className="text-xs">
                  Gender *
                </Label>
                <Select value={gender} onValueChange={(v) => setGender(v as any)}>
                  <SelectTrigger id="doc-gender" className="mt-1.5 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other / Third Gender</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="doc-district" className="text-xs">
                  District *
                </Label>
                <Input
                  id="doc-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1.5 text-xs"
                  required
                />
              </div>

              <div>
                <Label htmlFor="doc-state" className="text-xs">
                  State / UT *
                </Label>
                <Input
                  id="doc-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1.5 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="doc-address" className="text-xs">
                Permanent Residential Address *
              </Label>
              <Input
                id="doc-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 text-xs"
                required
              />
            </div>

            {/* Dynamic Specific Fields depending on Document Type */}
            <div className="rounded-lg border bg-muted/40 p-3.5 space-y-3">
              <span className="font-bold text-[11px] uppercase tracking-wider text-primary block">
                Certificate Specific Declarations
              </span>

              {docType === "INCOME_CERT" && (
                <div>
                  <Label htmlFor="doc-income" className="text-xs">
                    Annual Family Income (₹) *
                  </Label>
                  <Input
                    id="doc-income"
                    type="number"
                    value={annualIncome}
                    onChange={(e) => setAnnualIncome(e.target.value)}
                    className="mt-1 text-xs"
                    required
                  />
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Verified through State Revenue & Land Reforms Registry
                  </p>
                </div>
              )}

              {docType === "DOMICILE_CERT" && (
                <div>
                  <Label htmlFor="doc-years" className="text-xs">
                    Continuous Residence Duration in State (Years) *
                  </Label>
                  <Input
                    id="doc-years"
                    type="number"
                    value={residenceYears}
                    onChange={(e) => setResidenceYears(e.target.value)}
                    className="mt-1 text-xs"
                    required
                  />
                </div>
              )}

              {docType === "STUDENT_ID" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="doc-inst" className="text-xs">
                      College / University Name *
                    </Label>
                    <Input
                      id="doc-inst"
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      className="mt-1 text-xs"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="doc-course" className="text-xs">
                      Course / Degree Enrolled *
                    </Label>
                    <Input
                      id="doc-course"
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      className="mt-1 text-xs"
                      required
                    />
                  </div>
                </div>
              )}

              {docType === "SKILL_CERT" && (
                <div>
                  <Label htmlFor="doc-skill" className="text-xs">
                    PMKVY Skill Qualification / Trade *
                  </Label>
                  <Input
                    id="doc-skill"
                    value={skillTrade}
                    onChange={(e) => setSkillTrade(e.target.value)}
                    className="mt-1 text-xs"
                    required
                  />
                </div>
              )}

              {docType === "EMPLOYMENT_CARD" && (
                <div>
                  <Label htmlFor="doc-qual" className="text-xs">
                    Highest Educational Qualification *
                  </Label>
                  <Input
                    id="doc-qual"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="mt-1 text-xs"
                    required
                  />
                </div>
              )}

              {docType === "SENIOR_CARD" && (
                <p className="text-xs text-muted-foreground">
                  Includes automatic enrollment for Ayushman Vayoshri healthcare card and railway/bus transport priority.
                </p>
              )}

              {docType === "WOMEN_BENEFICIARY" && (
                <p className="text-xs text-muted-foreground">
                  Qualifies for Mukhyamantri Ladli Behna DBT, Matru Vandana scheme, and subsidized SHG micro-loans.
                </p>
              )}
            </div>

            {/* Security Guarantee */}
            <div className="flex items-center gap-2 rounded-md border border-emerald-600/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                Document will be cryptographically hashed (SHA-256), QR-coded, digitally signed, and registered for instant public verification.
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="bg-primary text-white text-xs gap-1.5">
              <Check className="size-3.5" />
              {submitting ? "Digitally Signing & Generating..." : "Generate & Sign Document"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
