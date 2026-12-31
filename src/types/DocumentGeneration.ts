import type { GovernmentIdType, IdCategory } from "./GovernmentId";

export type CreatableDocumentType =
  | "DOMICILE_CERT"
  | "INCOME_CERT"
  | "STUDENT_ID"
  | "SKILL_CERT"
  | "SENIOR_CARD"
  | "EMPLOYMENT_CARD"
  | "WOMEN_BENEFICIARY"
  | "CASTE_CERT"
  | "CHARACTER_CERT";

export interface CreateDocumentRequest {
  citizenId?: string;
  documentType: CreatableDocumentType;
  fullName: string;
  fatherOrSpouseName?: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  address: string;
  district: string;
  state: string;
  pincode?: string;
  issuingAuthority?: string;
  attributes: Record<string, string | number>;
}

export interface GeneratedDocumentReceipt {
  documentId: string;
  idType: GovernmentIdType;
  title: string;
  hindiTitle: string;
  category: IdCategory;
  issuingAuthority: string;
  fullName: string;
  fatherOrSpouseName?: string;
  dateOfBirth?: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  issueDate: string;
  expiryDate?: string;
  verificationStatus: "VERIFIED";
  verificationHash: string;
  qrData: string;
  attributes: Record<string, string | number>;
  digitalSignature: {
    signedBy: string;
    timestamp: string;
    algorithm: string;
    certSerial: string;
  };
}

export interface VerificationLookupResult {
  verified: boolean;
  document?: GeneratedDocumentReceipt;
  message: string;
  verifiedAt: string;
  verificationHashMatch: boolean;
}
