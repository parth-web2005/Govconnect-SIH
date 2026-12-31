export type DigiLockerCategory =
  | "EDUCATION"
  | "IDENTITY"
  | "CERTIFICATE"
  | "FINANCE"
  | "VEHICLE"
  | "MEDICAL"
  | "OTHER";

export interface DigiLockerDocument {
  id: string; // e.g. "DIGI-DOC-10492-01"
  citizenId: string;
  title: string;
  hindiTitle?: string;
  category: DigiLockerCategory;
  documentType: string; // e.g. "Class 10 Marksheet", "Caste Certificate", "Income Certificate"
  fileName: string;
  fileSize: number; // in bytes
  fileType: string; // e.g. "application/pdf", "image/png", "image/jpeg"
  fileDataUrl?: string; // base64 / data URL
  issuingAuthority: string;
  issueDate?: string;
  uploadedAt: string;
  sha256Hash: string;
  isSelfAttested: boolean;
  selfAttestationTimestamp: string;
  verificationStatus: "VERIFIED" | "SELF_ATTESTED" | "PENDING";
  qrData?: string;
  notes?: string;
}

export interface UploadDocumentPayload {
  title: string;
  category: DigiLockerCategory;
  documentType: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  fileDataUrl?: string;
  issuingAuthority: string;
  issueDate?: string;
  isSelfAttested: boolean;
  notes?: string;
}
