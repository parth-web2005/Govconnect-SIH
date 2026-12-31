export interface AuditLog {
  auditId: string;
  timestamp: string;
  requestId: string;
  actor: string;
  departmentId: string;
  action: string;
  dataType: string;
  status: "SUCCESS" | "FAILED" | "DENIED";
}
