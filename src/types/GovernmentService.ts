export interface GovernmentService {
  serviceId: string;
  name: string;
  departmentId: string;
  category: "CERTIFICATE" | "WELFARE" | "EDUCATION" | "HEALTH" | "TRANSPORT" | "PENSION";
  description: string;
  requiredInformation: string[];
  processingTimeDays: number;
  availability: "AVAILABLE" | "LIMITED" | "UNAVAILABLE";
  /** Workflow template executed when a citizen applies. */
  workflowTemplateId: string;
}
