export type ConsentStatus = "PENDING" | "GRANTED" | "DENIED" | "REVOKED" | "EXPIRED";

export interface ConsentDataItem {
  key: string;
  label: string;
  /** Data minimisation: share a derived answer instead of the raw value. */
  minimised?: string | undefined;
  sourceDepartmentId: string;
}

export interface Consent {
  consentId: string;
  citizenId: string;
  requestingDepartmentId: string;
  providingDepartmentId: string;
  purpose: string;
  dataRequested: ConsentDataItem[];
  status: ConsentStatus;
  createdAt: string;
  grantedAt?: string | undefined;
  expiresAt?: string | undefined;
  applicationId?: string | undefined;
}
