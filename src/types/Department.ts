export type IntegrationStatus = "CONNECTED" | "DEGRADED" | "OFFLINE" | "MAINTENANCE";

export interface Department {
  departmentId: string;
  name: string;
  shortName: string;
  description: string;
  apiName: string;
  apiBaseUrl: string;
  integrationStatus: IntegrationStatus;
  lastSyncAt: string;
  transactionCount: number;
  serviceIds: string[];
  /** Always true in this prototype — simulated department endpoints. */
  simulated: boolean;
}
