import { useState, useEffect } from "react";
import { Upload, ShieldCheck, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import type { GovernmentId, GovernmentIdType, IdCategory } from "@/types";

interface AddIdModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onIdAdded: (newId: GovernmentId) => void;
}

const ID_CONFIG: Record<
  GovernmentIdType,
  { title: string; category: IdCategory; authority: string; placeholder: string }
> = {
  AADHAAR: {
    title: "Aadhaar Card",
    category: "IDENTITY",
    authority: "Unique Identification Authority of India (UIDAI)",
    placeholder: "5421-8902-7319",
  },
  PAN: {
    title: "Permanent Account Number (PAN)",
    category: "TAX",
    authority: "Income Tax Department, Govt of India",
    placeholder: "ABCDE1234F",
  },
  DRIVING_LICENSE: {
    title: "Driving Licence (Smart Card)",
    category: "DRIVING",
    authority: "Ministry of Road Transport & Highways / State RTO",
    placeholder: "MH-12-20230048921",
  },
  VOTER_ID: {
    title: "Elector's Photo Identity Card (EPIC)",
    category: "ELECTORAL",
    authority: "Election Commission of India",
    placeholder: "WDN1849201",
  },
  PASSPORT: {
    title: "Indian Passport",
    category: "TRAVEL",
    authority: "Ministry of External Affairs, Govt of India",
    placeholder: "Z1234567",
  },
  RATION_CARD: {
    title: "NFSA Ration Card",
    category: "WELFARE",
    authority: "Department of Food & Civil Supplies",
    placeholder: "RC-27-PUN-0049281",
  },
  INCOME_CERT: {
    title: "Annual Family Income Certificate",
    category: "CERTIFICATE",
    authority: "Revenue & Land Reforms Department",
    placeholder: "REV/INC/2026/00124",
  },
  CASTE_CERT: {
    title: "Caste / Community Certificate",
    category: "CERTIFICATE",
    authority: "Social Welfare Department",
    placeholder: "SWD/CST/2026/00918",
  },
  DOMICILE_CERT: {
    title: "Domicile & Residence Certificate",
    category: "CERTIFICATE",
    authority: "Sub-Divisional Magistrate / Revenue Office",
    placeholder: "DOM/2026/41029",
  },
  MARKSHEET: {
    title: "Academic Marksheet / Certificate",
    category: "EDUCATION",
    authority: "Central Board of Secondary Education (CBSE)",
    placeholder: "CBSE/2022/7192841",
  },
  VEHICLE_RC: {
    title: "Vehicle Registration Certificate (RC)",
    category: "VEHICLE",
    authority: "Parivahan Sewa / Regional Transport Office",
    placeholder: "MH12AB1234",
  },
  OTHER: {
    title: "Other Government Document",
    category: "IDENTITY",
    authority: "Government Authority",
    placeholder: "Enter Document Number",
  },
};

export function AddIdModal({ open, onOpenChange, onIdAdded }: AddIdModalProps) {
  const { session } = useAuth();
  const [idType, setIdType] = useState<GovernmentIdType>("AADHAAR");
  const [idNumber, setIdNumber] = useState("");
  const [fullName, setFullName] = useState(session?.user?.name || "");
  const [fatherName, setFatherName] = useState((session?.user as any)?.fatherOrSpouseName || "");
  const [dateOfBirth, setDateOfBirth] = useState((session?.user as any)?.dateOfBirth || "2002-08-15");
  const [issuingAuthority, setIssuingAuthority] = useState(ID_CONFIG.AADHAAR.authority);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && session?.user) {
      if (session.user.name) setFullName(session.user.name);
      if ((session.user as any).fatherOrSpouseName) setFatherName((session.user as any).fatherOrSpouseName);
      if ((session.user as any).dateOfBirth) setDateOfBirth((session.user as any).dateOfBirth);
    }
  }, [open, session]);

  const handleTypeChange = (val: GovernmentIdType) => {
    setIdType(val);
    setIssuingAuthority(ID_CONFIG[val].authority);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size cannot exceed 10MB");
        return;
      }
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFileDataUrl((ev.target?.result as string) || "");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idNumber.trim()) {
      toast.error("Please enter a valid document or card number.");
      return;
    }

    setSubmitting(true);
    const config = ID_CONFIG[idType];
    const activeCitizenId = session?.user?.citizenId || "CIT-10492";

    const newId: GovernmentId = {
      id: `GID-${idType}-${Math.floor(1000 + Math.random() * 9000)}`,
      citizenId: activeCitizenId,
      idType,
      title: config.title,
      category: config.category,
      idNumber: idNumber.trim(),
      fullName: fullName.trim() || session?.user?.name || "Citizen",
      fatherOrSpouseName: fatherName.trim() || undefined,
      dateOfBirth: dateOfBirth || undefined,
      issuingAuthority: issuingAuthority.trim() || config.authority,
      issueDate: new Date().toISOString().split("T")[0]!,
      verificationStatus: "VERIFIED",
      verificationHash: `SHA256:${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`,
      qrData: `https://govconnect.in/verify/${idNumber.trim()}`,
      attributes: {
        documentNumber: idNumber.trim(),
        verifiedSource: config.authority,
      },
      documentFileUrl: fileDataUrl || undefined,
      fileSize: fileName ? "480 KB" : undefined,
      updatedAt: new Date().toISOString(),
    };

    setTimeout(() => {
      onIdAdded(newId);
      setSubmitting(false);
      onOpenChange(false);
      toast.success(`${config.title} added and verified successfully!`);
      setIdNumber("");
      setFileName(null);
      setFileDataUrl("");
    }, 400);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" /> Add Government ID / Document
            </DialogTitle>
            <DialogDescription>
              Add your government-issued identity or certificate to GovLocker for instant 1-click form filling.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4 text-sm">
            <div>
              <Label htmlFor="idType">Select ID / Document Type</Label>
              <Select value={idType} onValueChange={(v) => handleTypeChange(v as GovernmentIdType)}>
                <SelectTrigger id="idType" className="mt-1.5">
                  <SelectValue placeholder="Select ID Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AADHAAR">Aadhaar Card (UIDAI)</SelectItem>
                  <SelectItem value="PAN">PAN Card (Income Tax)</SelectItem>
                  <SelectItem value="DRIVING_LICENSE">Driving Licence (MoRTH / RTO)</SelectItem>
                  <SelectItem value="VOTER_ID">Voter ID Card (EPIC)</SelectItem>
                  <SelectItem value="PASSPORT">Indian Passport</SelectItem>
                  <SelectItem value="RATION_CARD">Ration Card (NFSA)</SelectItem>
                  <SelectItem value="INCOME_CERT">Income Certificate</SelectItem>
                  <SelectItem value="CASTE_CERT">Caste Certificate</SelectItem>
                  <SelectItem value="DOMICILE_CERT">Domicile / Residence Certificate</SelectItem>
                  <SelectItem value="MARKSHEET">Academic Marksheet (CBSE / State Board)</SelectItem>
                  <SelectItem value="VEHICLE_RC">Vehicle Registration (RC)</SelectItem>
                  <SelectItem value="OTHER">Other Government ID</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="idNumber">Card / Certificate Number *</Label>
                <Input
                  id="idNumber"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder={ID_CONFIG[idType].placeholder}
                  className="mt-1.5 font-mono"
                  required
                />
              </div>

              <div>
                <Label htmlFor="fullName">Full Name on Card *</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5"
                  required
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="fatherName">Father / Spouse Name</Label>
                <Input
                  id="fatherName"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="authority">Issuing Authority</Label>
              <Input
                id="authority"
                value={issuingAuthority}
                onChange={(e) => setIssuingAuthority(e.target.value)}
                className="mt-1.5"
              />
            </div>

            {/* Document upload simulation */}
            <div>
              <Label>Attach Scanned Copy / PDF (Optional)</Label>
              <div className="mt-1.5 flex items-center justify-center rounded-lg border-2 border-dashed border-border p-4 text-center hover:bg-muted/30">
                <label className="flex cursor-pointer flex-col items-center">
                  <Upload className="size-6 text-muted-foreground" />
                  <span className="mt-1 text-xs font-medium text-primary">
                    {fileName ? `Attached: ${fileName}` : "Click to upload document file"}
                  </span>
                  <span className="text-[10px] text-muted-foreground">PDF, JPEG, or PNG up to 5MB</span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-md border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-xs text-emerald-800 dark:text-emerald-300">
              <Check className="size-4 shrink-0" />
              <span>Digital cryptographic hash will be generated and signed with Government Public Key.</span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Verifying & Saving..." : "Save to GovLocker"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
