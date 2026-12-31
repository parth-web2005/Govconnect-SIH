export type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "IN_VERIFICATION"
  | "INFO_REQUESTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED";

export interface Document {
  documentId: string;
  name: string;
  type: string;
  sourceDepartmentId?: string | undefined;
  reused: boolean;
  uploadedAt: string;
  verified: boolean;
}

export interface Application {
  applicationId: string;
  citizenId: string;
  citizenName: string;
  serviceId: string;
  serviceName: string;
  departmentId: string;
  status: ApplicationStatus;
  currentStage: string;
  createdAt: string;
  updatedAt: string;
  remarks?: string | undefined;
  documents: Document[];
  reusedAttributeIds: string[];
}
