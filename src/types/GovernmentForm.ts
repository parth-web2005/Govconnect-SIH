import type { GovernmentIdType } from "./GovernmentId";

export type FormCategory =
  | "CENTRAL_SCHEME"
  | "CERTIFICATES"
  | "IDENTITY_TRAVEL"
  | "EDUCATION_STUDENTS"
  | "WELFARE_PENSION"
  | "TRANSPORT";

export interface FormFieldDefinition {
  fieldId: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea";
  options?: string[];
  placeholder?: string;
  required: boolean;
  helpText?: string;
  validationRegex?: string;
  autoFillSource?: {
    idType: GovernmentIdType | "CITIZEN_PROFILE";
    fieldKey: string;
  };
}

export interface IndianGovernmentForm {
  formId: string;
  title: string;
  hindiTitle?: string;
  category: FormCategory;
  department: string;
  ministry: string;
  description: string;
  feeAmount: number;
  processingTimeDays: number;
  eligibilityCriteria: string[];
  requiredDocumentTypes: GovernmentIdType[];
  fields: FormFieldDefinition[];
  portalUrl?: string;
}

export interface FormSubmissionPayload {
  formId: string;
  citizenId: string;
  formData: Record<string, unknown>;
  attachedDocumentIds: string[];
  reusedAttributes: string[];
}

export interface FormSubmissionReceipt {
  applicationId: string;
  formId: string;
  formTitle: string;
  department: string;
  citizenName: string;
  citizenId: string;
  submissionDate: string;
  estimatedCompletionDate: string;
  referenceNumber: string;
  qrData: string;
  feesPaid: number;
  status: string;
  summary: Record<string, unknown>;
}
