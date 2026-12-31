import type { IntegrationStatus } from "./Department";

export type AuthType = "JWT" | "OAUTH2" | "API_KEY";
export type DataFormat = "JSON" | "XML";

export interface Integration {
  integrationId: string;
  departmentId: string;
  departmentName: string;
  apiBaseUrl: string;
  authType: AuthType;
  dataFormat: DataFormat;
  version: string;
  status: IntegrationStatus;
  uptimePercent: number;
  avgLatencyMs: number;
  requests24h: number;
  errors24h: number;
  lastSuccessfulRequestAt: string;
}

export interface FieldMapping {
  mappingId: string;
  departmentId: string;
  sourceField: string;
  targetField: string;
  transformation: "DIRECT" | "DATE_ISO" | "UPPERCASE" | "CONCAT" | "BOOLEAN_DERIVED";
  notes?: string | undefined;
}

export interface ApiTransaction {
  transactionId: string;
  requestId: string;
  source: string;
  destination: string;
  endpoint: string;
  method: "GET" | "POST" | "PUT";
  status: "SUCCESS" | "FAILED" | "QUEUED" | "RETRYING";
  httpStatus: number;
  responseTimeMs: number;
  timestamp: string;
  retryCount: number;
  failureReason?: string | undefined;
}
