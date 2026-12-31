export type IdCategory =
  | "IDENTITY"
  | "TAX"
  | "DRIVING"
  | "ELECTORAL"
  | "TRAVEL"
  | "WELFARE"
  | "CERTIFICATE"
  | "EDUCATION"
  | "VEHICLE";

export type GovernmentIdType =
  | "AADHAAR"
  | "PAN"
  | "DRIVING_LICENSE"
  | "VOTER_ID"
  | "PASSPORT"
  | "RATION_CARD"
  | "INCOME_CERT"
  | "CASTE_CERT"
  | "DOMICILE_CERT"
  | "MARKSHEET"
  | "VEHICLE_RC"
  | "OTHER";

export interface GovernmentId {
  id: string; // e.g. "GID-AADHAAR-01"
  citizenId: string; // e.g. "CIT-10492"
  idType: GovernmentIdType;
  title: string;
  category: IdCategory;
  idNumber: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  fatherOrSpouseName?: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate?: string;
  verificationStatus: "VERIFIED" | "PENDING" | "UNVERIFIED";
  verificationHash: string;
  qrData?: string;
  attributes: Record<string, string | number | boolean>;
  documentFileUrl?: string;
  fileSize?: string;
  updatedAt: string;
}
