/**
 * Service layer — one module per backend resource.
 * Endpoint paths match the planned Spring Boot controllers exactly.
 */
import { apiClient } from "./api";
import type {
  ApiTransaction,
  Application,
  ApplicationStatus,
  AuditLog,
  AuthSession,
  Citizen,
  Consent,
  Department,
  FieldMapping,
  GovernmentService,
  Integration,
  IntegrationStatus,
  LoginRequest,
  AppNotification,
  RegisterRequest,
  User,
  Workflow,
  GovernmentId,
  IndianGovernmentForm,
  FormSubmissionPayload,
  FormSubmissionReceipt,
  CreateDocumentRequest,
  GeneratedDocumentReceipt,
  VerificationLookupResult,
  DigiLockerDocument,
  UploadDocumentPayload,
  DepartmentMessage,
  CreateMessagePayload,
  ReplyMessagePayload,
  GovernmentChallan,
  TreasurySettlementBatch,
} from "@/types";

/** POST /api/auth/login → { token, user, role } */
export const authService = {
  login: (body: LoginRequest) => apiClient.post<AuthSession>("/auth/login", body),
  aadhaarLogin: (body: { aadhaarNumber: string; otp: string }) =>
    apiClient.post<AuthSession>("/auth/aadhaar-login", body),
  register: (body: RegisterRequest) =>
    apiClient.post<{ message: string; user: User }>("/auth/register", body),
  changePassword: (body: { currentPassword: string; newPassword: string; identifier?: string }) =>
    apiClient.post<{ success: boolean; message: string }>("/auth/change-password", body),
  resetPassword: (body: { identifier: string; otp: string; newPassword: string }) =>
    apiClient.post<{ success: boolean; message: string }>("/auth/reset-password", body),
  forgotPassword: (identifier: string) =>
    Promise.resolve({
      success: true,
      message: `Verification OTP has been generated for ${identifier}. For testing/demo use OTP: 123456`,
      testOtp: "123456",
    }),
  verifyOtp: (otp: string) =>
    otp.trim() === "123456" || otp.length === 6
      ? Promise.resolve({ verified: true })
      : Promise.reject({ status: 400, message: "Enter valid 6-digit OTP (demo OTP: 123456)." }),
  dbStatus: () =>
    apiClient.get<{
      status: string;
      database: string;
      databaseName: string;
      host: string;
      port: number;
      isOnline: boolean;
      sslEnabled: boolean;
      ping: string;
      totalTables: number;
      userCount: number;
      uploadedDocumentCount: number;
      platform: string;
      timestamp: string;
    }>("/db/status"),
};

export const citizenService = {
  getById: (citizenId: string) => apiClient.get<Citizen>(`/citizens/${citizenId}`),
};

export const departmentService = {
  list: () => apiClient.get<Department[]>("/departments"),
};

export const serviceCatalog = {
  list: () => apiClient.get<GovernmentService[]>("/services"),
};

export const applicationService = {
  list: () => apiClient.get<Application[]>("/applications"),
  getById: (id: string) => apiClient.get<Application>(`/applications/${id}`),
  create: (body: { serviceId: string; reusedAttributeIds: string[] }) =>
    apiClient.post<Application>("/applications", body),
  decide: (id: string, status: ApplicationStatus, remarks?: string) =>
    apiClient.post<Application>(`/applications/${id}/decision`, { status, remarks }),
};

export const consentService = {
  list: () => apiClient.get<Consent[]>("/consents"),
  approve: (id: string) => apiClient.post<Consent>(`/consents/${id}/approve`),
  deny: (id: string) => apiClient.post<Consent>(`/consents/${id}/deny`),
  revoke: (id: string) => apiClient.post<Consent>(`/consents/${id}/revoke`),
};

export const workflowService = {
  getByApplication: (applicationId: string) =>
    apiClient.get<Workflow>(`/workflows/${applicationId}`),
  advance: (applicationId: string) =>
    apiClient.post<Workflow>(`/workflows/${applicationId}/advance`),
};

export const integrationService = {
  list: () => apiClient.get<Integration[]>("/integrations"),
  health: (id: string) =>
    apiClient.get<{ status: IntegrationStatus; uptimePercent: number; avgLatencyMs: number }>(
      `/integrations/${id}/health`,
    ),
  test: (departmentId: string) =>
    apiClient.post<{ requestId: string; status: number; ok: boolean; latencyMs: number }>(
      "/integrations/test",
      { departmentId },
    ),
  setStatus: (departmentId: string, status: IntegrationStatus) =>
    apiClient.post<{ departmentId: string; status: IntegrationStatus }>("/integrations/status", {
      departmentId,
      status,
    }),
  fetchCitizen: (departmentId: string) =>
    apiClient.post<{
      requestId: string;
      status: number;
      raw: Record<string, unknown>;
      normalised: Record<string, unknown>;
    }>("/integrations/fetch-citizen", { departmentId }),
  mappings: () => apiClient.get<FieldMapping[]>("/mappings"),
  updateMapping: (id: string, body: Partial<FieldMapping>) =>
    apiClient.put<FieldMapping>(`/mappings/${id}`, body),
  transactions: () => apiClient.get<ApiTransaction[]>("/transactions"),
};

export const auditService = {
  list: () => apiClient.get<AuditLog[]>("/audit-logs"),
};

export const notificationService = {
  list: () => apiClient.get<AppNotification[]>("/notifications"),
  markRead: (id: string) => apiClient.post<AppNotification>(`/notifications/${id}/read`),
  markAllRead: () => apiClient.post<{ updated: number }>("/notifications/read-all"),
};

export const governmentIdService = {
  list: () => apiClient.get<GovernmentId[]>("/government-ids"),
  getById: (id: string) => apiClient.get<GovernmentId>(`/government-ids/${id}`),
  create: (body: Partial<GovernmentId>) => apiClient.post<GovernmentId>("/government-ids", body),
  delete: (id: string) => apiClient.delete<{ success: boolean; removedId: string }>(`/government-ids/${id}`),
};

export const governmentFormService = {
  list: () => apiClient.get<IndianGovernmentForm[]>("/government-forms"),
  getById: (id: string) => apiClient.get<IndianGovernmentForm>(`/government-forms/${id}`),
  submit: (formId: string, payload: FormSubmissionPayload) =>
    apiClient.post<FormSubmissionReceipt>(`/government-forms/${formId}/submit`, payload),
};

export const documentService = {
  create: (body: CreateDocumentRequest) =>
    apiClient.post<GeneratedDocumentReceipt>("/documents/create", body),
  verify: (id: string) =>
    apiClient.get<VerificationLookupResult>(`/documents/verify/${encodeURIComponent(id)}`),
};

export const digiLockerService = {
  list: () => apiClient.get<DigiLockerDocument[]>("/uploaded-documents"),
  upload: (payload: UploadDocumentPayload) =>
    apiClient.post<DigiLockerDocument>("/uploaded-documents", payload),
  delete: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/uploaded-documents/${encodeURIComponent(id)}`),
};

export const messageService = {
  list: () => apiClient.get<DepartmentMessage[]>("/messages"),
  create: (body: CreateMessagePayload) => apiClient.post<DepartmentMessage>("/messages", body),
  reply: (id: string, body: ReplyMessagePayload) =>
    apiClient.post<DepartmentMessage>(`/messages/${encodeURIComponent(id)}/reply`, body),
  close: (id: string) => apiClient.post<DepartmentMessage>(`/messages/${encodeURIComponent(id)}/close`),
};

export const paymentService = {
  listChallans: () => apiClient.get<GovernmentChallan[]>("/challans"),
  getChallan: (id: string) => apiClient.get<GovernmentChallan>(`/challans/${encodeURIComponent(id)}`),
  createChallan: (body: GovernmentChallan) => apiClient.post<GovernmentChallan>("/challans", body),
  listTreasuryBatches: () => apiClient.get<TreasurySettlementBatch[]>("/treasury/batches"),
  verifyGrn: (grn: string) =>
    apiClient.post<{
      verified: boolean;
      grn: string;
      cin?: string;
      amount?: number;
      serviceName?: string;
      departmentName?: string;
      status?: string;
      paymentDate?: string;
      bankReferenceNumber?: string;
      digitalSignature?: string;
      treasuryBranch?: string;
      rbiSettlementStatus?: string;
      message?: string;
    }>("/treasury/verify-grn", { grn }),
};


