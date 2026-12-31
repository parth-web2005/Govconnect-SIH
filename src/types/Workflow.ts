export type WorkflowStepStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED" | "SKIPPED";

export interface WorkflowStep {
  stepId: string;
  name: string;
  departmentId: string;
  status: WorkflowStepStatus;
  timestamp?: string | undefined;
  remarks?: string | undefined;
  requestId?: string | undefined;
}

export interface Workflow {
  workflowId: string;
  applicationId: string;
  templateId: string;
  name: string;
  currentStepIndex: number;
  steps: WorkflowStep[];
}
