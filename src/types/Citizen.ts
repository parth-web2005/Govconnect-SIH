export type VerificationStatus = "VERIFIED" | "PENDING" | "UNVERIFIED" | "EXPIRED";

export interface CitizenAttribute {
  attributeId: string;
  label: string;
  value: string;
  /** Department that is the authoritative source of this attribute. */
  sourceDepartmentId: string;
  verificationStatus: VerificationStatus;
  lastUpdated: string;
  consentRequired: boolean;
  consentStatus: "GRANTED" | "NOT_REQUESTED" | "DENIED" | "REVOKED";
  category: "IDENTITY" | "RESIDENCE" | "INCOME" | "EDUCATION" | "HEALTH" | "CERTIFICATE";
}

export interface Citizen {
  citizenId: string;
  name: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  email: string;
  mobile: string;
  address: string;
  district: string;
  state: string;
  pincode: string;
  verificationStatus: VerificationStatus;
  profileCompleteness: number;
  attributes: CitizenAttribute[];
}
