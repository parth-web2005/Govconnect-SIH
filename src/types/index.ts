export * from "./User";
export * from "./Citizen";
export * from "./Department";
export * from "./GovernmentService";
export * from "./Application";
export * from "./Consent";
export * from "./Integration";
export * from "./Workflow";
export * from "./Notification";
export * from "./AuditLog";
export * from "./GovernmentId";
export * from "./GovernmentForm";
export * from "./DocumentGeneration";
export * from "./DigiLockerDocument";
export * from "./Message";
export * from "./Payment";

export interface ApiResponse<T> {
  data: T;
  message?: string | undefined;
  timestamp: string;
}

export interface ApiError {
  status: number;
  message: string;
  requestId?: string | undefined;
}
