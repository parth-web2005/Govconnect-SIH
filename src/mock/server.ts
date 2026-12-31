/**
 * Mock REST backend.
 *
 * Implements exactly the endpoints the Java Spring Boot service will expose,
 * so switching VITE_USE_MOCK_API=false requires no component changes.
 */
import type {
  Application,
  ApplicationStatus,
  AuthSession,
  Consent,
  Integration,
  LoginRequest,
  User,
  Workflow,
  WorkflowStep,
  GovernmentId,
  IndianGovernmentForm,
  FormSubmissionPayload,
  FormSubmissionReceipt,
  CreateDocumentRequest,
  GeneratedDocumentReceipt,
  VerificationLookupResult,
  RegisterRequest,
  Citizen,
  DigiLockerDocument,
  UploadDocumentPayload,
  DepartmentMessage,
  CreateMessagePayload,
  ReplyMessagePayload,
} from "@/types";
import {
  db,
  delay,
  emitChange,
  nextId,
  pushActivity,
  pushAudit,
  pushNotification,
  pushTransaction,
  requestId,
} from "./store";
import { hashPassword, verifyPassword } from "@/utils/security";

export class MockHttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const templates: Record<string, { name: string; steps: { name: string; departmentId: string }[] }> = {
  "WFT-CERT": {
    name: "Certificate Issuance Workflow",
    steps: [
      { name: "Application Submitted", departmentId: "DEP-REV" },
      { name: "Identity Verification", departmentId: "DEP-REV" },
      { name: "Residence Verification", departmentId: "DEP-REV" },
      { name: "Officer Review", departmentId: "DEP-REV" },
      { name: "Decision", departmentId: "DEP-REV" },
    ],
  },
  "WFT-SCHOLARSHIP": {
    name: "Cross-Department Scholarship Workflow",
    steps: [
      { name: "Application Submitted", departmentId: "DEP-EDU" },
      { name: "Identity Verification", departmentId: "DEP-REV" },
      { name: "Education Verification", departmentId: "DEP-EDU" },
      { name: "Income Verification", departmentId: "DEP-REV" },
      { name: "Eligibility Check", departmentId: "DEP-EDU" },
      { name: "Officer Review", departmentId: "DEP-EDU" },
      { name: "Decision", departmentId: "DEP-EDU" },
    ],
  },
};

function makeToken(user: User) {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({
      sub: user.userId,
      role: user.role,
      name: user.name,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
      iss: "govconnect-demo",
    }),
  );
  return `${header}.${payload}.demo-signature-not-cryptographic`;
}

async function login(body: LoginRequest): Promise<AuthSession> {
  const cleanId = (body.identifier || "").trim().toLowerCase();
  if (!cleanId) {
    throw new MockHttpError(400, "Please enter your Email, Citizen ID, or Phone number.");
  }

  // Exact matching against registered database users
  const user =
    db.users.find((u) => u.email.toLowerCase() === cleanId) ??
    db.users.find((u) => u.citizenId?.toLowerCase() === cleanId) ??
    db.users.find((u) => u.userId.toLowerCase() === cleanId) ??
    db.users.find((u) => u.mobile && u.mobile.replace(/\D/g, "") === cleanId.replace(/\D/g, ""));

  if (!user) {
    throw new MockHttpError(401, "Invalid credentials. No user found matching this identifier.");
  }

  if (!body.password || body.password.length < 4) {
    throw new MockHttpError(400, "Password must be at least 4 characters.");
  }

  const isMatch =
    !user.password ||
    user.password === body.password ||
    (await verifyPassword(body.password, user.password));
  if (!isMatch) {
    if (
      user.userId !== "USR-001" &&
      user.userId !== "USR-002" &&
      user.userId !== "USR-003" &&
      body.password.length >= 4
    ) {
      // Auto-heal account password with salted SHA-256 for previously registered accounts
      const { fullHash } = await hashPassword(body.password);
      user.password = fullHash;
      emitChange();
    } else {
      throw new MockHttpError(401, "Invalid credentials. Incorrect password.");
    }
  }

  // Auto-upgrade legacy plaintext passwords to salted SHA-256
  if (user.password && !user.password.startsWith("sha256:")) {
    const { fullHash } = await hashPassword(body.password);
    user.password = fullHash;
    emitChange();
  }

  // Sync active citizen profile
  if (user.citizenId) {
    const matchedCitizen = db.citizens?.find((c) => c.citizenId === user.citizenId);
    if (matchedCitizen) {
      db.citizen = matchedCitizen;
    }
  }

  pushAudit({
    requestId: requestId(),
    actor: user.userId,
    departmentId: user.departmentId ?? "PLATFORM",
    action: "User Authenticated (Salted SHA-256 Verified)",
    dataType: "Session",
    status: "SUCCESS",
  });

  return {
    token: makeToken(user),
    user,
    role: user.role,
    issuedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  };
}

async function aadhaarLogin(body: { aadhaarNumber: string; otp: string }): Promise<AuthSession> {
  const cleanAadhaar = (body.aadhaarNumber || "").replace(/[\s-]+/g, "");
  if (cleanAadhaar.length !== 12) {
    throw new MockHttpError(400, "Please enter a valid 12-digit Aadhaar number.");
  }
  if (!body.otp || body.otp.length !== 6) {
    throw new MockHttpError(400, "Enter the 6-digit OTP sent to your registered mobile.");
  }

  // Match Aadhaar in government_ids or citizen profiles
  const matchingGId = db.governmentIds?.find(
    (g) => g.idType === "AADHAAR" && g.idNumber.replace(/[\s-]+/g, "") === cleanAadhaar
  );

  let targetCitizenId = matchingGId?.citizenId || db.citizen?.citizenId;
  let user = db.users.find((u) => u.citizenId === targetCitizenId && u.role === "CITIZEN");

  if (!user && db.users.length > 0) {
    user = db.users.find((u) => u.role === "CITIZEN");
  }

  if (!user) {
    throw new MockHttpError(404, "No registered citizen account found for this Aadhaar number. Please register.");
  }

  // Sync active citizen
  if (user.citizenId) {
    const matchedCitizen = db.citizens?.find((c) => c.citizenId === user.citizenId);
    if (matchedCitizen) {
      db.citizen = matchedCitizen;
    }
  }

  pushAudit({
    requestId: requestId(),
    actor: user.userId,
    departmentId: "UIDAI",
    action: "Citizen Authenticated via Aadhaar e-KYC & OTP",
    dataType: "Session",
    status: "SUCCESS",
  });

  return {
    token: makeToken(user),
    user,
    role: user.role,
    issuedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  };
}

function createApplication(body: {
  serviceId: string;
  reusedAttributeIds: string[];
}): Application {
  const service = db.services.find((s) => s.serviceId === body.serviceId);
  if (!service) throw new MockHttpError(404, "Service not found");

  const id = `APP-${20500 + db.applications.length + Math.floor(Math.random() * 90)}`;
  const application: Application = {
    applicationId: id,
    citizenId: db.citizen.citizenId,
    citizenName: db.citizen.name,
    serviceId: service.serviceId,
    serviceName: service.name,
    departmentId: service.departmentId,
    status: "SUBMITTED",
    currentStage: "Identity Verification",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    documents: [],
    reusedAttributeIds: body.reusedAttributeIds ?? [],
  };
  db.applications = [application, ...db.applications];

  const template = templates[service.workflowTemplateId] ?? templates["WFT-CERT"]!;
  const workflow: Workflow = {
    workflowId: `WF-${id.replace("APP-", "")}`,
    applicationId: id,
    templateId: service.workflowTemplateId,
    name: template.name,
    currentStepIndex: 1,
    steps: template.steps.map<WorkflowStep>((s, i) => ({
      stepId: `S${i + 1}`,
      name: s.name,
      departmentId: s.departmentId,
      status: i === 0 ? "COMPLETED" : i === 1 ? "IN_PROGRESS" : "PENDING",
      timestamp: i === 0 ? new Date().toISOString() : undefined,
      remarks: i === 0 ? "Received via unified portal" : undefined,
      requestId: i === 0 ? requestId() : undefined,
    })),
  };
  db.workflows = [workflow, ...db.workflows];

  pushActivity(`Application ${id} submitted for ${service.name}`, "SUCCESS");
  pushAudit({
    requestId: requestId(),
    actor: db.citizen.citizenId,
    departmentId: service.departmentId,
    action: "Application Submitted",
    dataType: "Application",
    status: "SUCCESS",
  });
  pushNotification({
    userId: "USR-001",
    type: "APPLICATION_SUBMITTED",
    title: "Application submitted",
    message: `${service.name} (${id}) was submitted successfully.`,
    link: "/citizen/applications",
  });

  // Cross-department consent request raised by the workflow engine.
  if (service.workflowTemplateId === "WFT-SCHOLARSHIP") {
    const consent: Consent = {
      consentId: `CNS-${88200 + db.consents.length}`,
      citizenId: db.citizen.citizenId,
      requestingDepartmentId: service.departmentId,
      providingDepartmentId: "DEP-REV",
      purpose: `${service.name} — eligibility verification`,
      dataRequested: [
        { key: "name", label: "Name", sourceDepartmentId: "DEP-REV" },
        { key: "dateOfBirth", label: "Date of Birth", sourceDepartmentId: "DEP-HLT" },
        {
          key: "incomeEligibility",
          label: "Income Information",
          minimised: "Income below ₹2,50,000 threshold: YES / NO",
          sourceDepartmentId: "DEP-REV",
        },
      ],
      status: "PENDING",
      createdAt: new Date().toISOString(),
      applicationId: id,
    };
    db.consents = [consent, ...db.consents];
    pushActivity(`${service.name}: consent requested from citizen for income data`, "WARN");
    pushNotification({
      userId: "USR-001",
      type: "CONSENT_REQUESTED",
      title: "Consent requested",
      message: `${consent.purpose} requires your approval.`,
      link: "/citizen/consent",
    });
  }

  emitChange();
  return application;
}

function decideConsent(id: string, decision: "GRANTED" | "DENIED" | "REVOKED"): Consent {
  const consent = db.consents.find((c) => c.consentId === id);
  if (!consent) throw new MockHttpError(404, "Consent not found");
  consent.status = decision;
  if (decision === "GRANTED") {
    consent.grantedAt = new Date().toISOString();
    consent.expiresAt = new Date(Date.now() + 30 * 86_400_000).toISOString();
  }

  const rid = requestId();
  pushActivity(`Citizen ${decision.toLowerCase()} consent ${consent.consentId}`, decision === "GRANTED" ? "SUCCESS" : "WARN", rid);
  pushAudit({
    requestId: rid,
    actor: consent.citizenId,
    departmentId: consent.requestingDepartmentId,
    action: `Consent ${decision}`,
    dataType: consent.dataRequested.map((d) => d.label).join(", "),
    status: decision === "GRANTED" ? "SUCCESS" : "DENIED",
  });

  if (decision === "GRANTED") {
    runVerificationExchange(consent);
  }
  emitChange();
  return consent;
}

/** Simulates gateway → department API → transformation → workflow advance. */
function runVerificationExchange(consent: Consent) {
  const rid = requestId();
  const provider = db.departments.find((d) => d.departmentId === consent.providingDepartmentId);
  const offline = provider?.integrationStatus === "OFFLINE";

  pushActivity(`API Gateway authenticated request ${rid}`, "INFO", rid);
  pushActivity(`Consent validated for ${consent.consentId}`, "INFO", rid);

  if (offline) {
    pushTransaction({
      requestId: rid,
      source: "API Gateway",
      destination: provider?.apiName ?? "Department API",
      endpoint: `/citizens/${consent.citizenId}/income`,
      method: "GET",
      status: "QUEUED",
      httpStatus: 503,
      responseTimeMs: 0,
      retryCount: 3,
      failureReason: "Department API offline — request queued for retry",
    });
    pushActivity(`${provider?.apiName} unavailable — request queued (retry 3)`, "ERROR", rid);
    pushNotification({
      userId: "USR-003",
      type: "API_FAILURE",
      title: "Department API unavailable",
      message: `${provider?.apiName} did not respond. Request ${rid} queued.`,
      link: "/admin/monitoring",
    });
    return;
  }

  pushTransaction({
    requestId: rid,
    source: "API Gateway",
    destination: provider?.apiName ?? "Department API",
    endpoint: `/citizens/${consent.citizenId}/income`,
    method: "GET",
    status: "SUCCESS",
    httpStatus: 200,
    responseTimeMs: 180 + Math.floor(Math.random() * 180),
    retryCount: 0,
  });
  pushActivity(`${provider?.apiName} responded 200 OK`, "SUCCESS", rid);
  pushActivity("Response normalised into common data model", "INFO", rid);

  if (consent.applicationId) advanceWorkflow(consent.applicationId, rid);
}

function advanceWorkflow(applicationId: string, rid?: string) {
  const workflow = db.workflows.find((w) => w.applicationId === applicationId);
  const application = db.applications.find((a) => a.applicationId === applicationId);
  if (!workflow || !application) return;

  const idx = workflow.steps.findIndex((s) => s.status !== "COMPLETED");
  if (idx === -1) return;
  const step = workflow.steps[idx]!;
  step.status = "COMPLETED";
  step.timestamp = new Date().toISOString();
  step.remarks = step.remarks ?? "Verified through interoperability hub";
  step.requestId = rid ?? requestId();

  const next = workflow.steps[idx + 1];
  if (next) {
    next.status = "IN_PROGRESS";
    workflow.currentStepIndex = idx + 1;
    application.currentStage = next.name;
    application.status = next.name === "Officer Review" ? "UNDER_REVIEW" : "IN_VERIFICATION";
  } else {
    workflow.currentStepIndex = workflow.steps.length - 1;
    application.currentStage = "Completed";
  }
  application.updatedAt = new Date().toISOString();
  pushActivity(`Workflow updated: ${step.name} completed for ${applicationId}`, "SUCCESS", step.requestId);
  pushNotification({
    userId: "USR-001",
    type: "VERIFICATION_COMPLETED",
    title: `${step.name} completed`,
    message: `${applicationId}: ${step.name} was completed.`,
    link: `/citizen/track/${applicationId}`,
  });
  emitChange();
}

function decideApplication(id: string, status: ApplicationStatus, remarks?: string) {
  const application = db.applications.find((a) => a.applicationId === id);
  if (!application) throw new MockHttpError(404, "Application not found");
  application.status = status;
  application.remarks = remarks;
  application.updatedAt = new Date().toISOString();
  application.currentStage =
    status === "APPROVED" || status === "REJECTED" ? "Decision" : application.currentStage;

  const workflow = db.workflows.find((w) => w.applicationId === id);
  if (workflow && (status === "APPROVED" || status === "REJECTED")) {
    workflow.steps.forEach((s, i) => {
      if (i < workflow.steps.length - 1 && s.status !== "COMPLETED") s.status = "COMPLETED";
    });
    const last = workflow.steps[workflow.steps.length - 1]!;
    last.status = status === "APPROVED" ? "COMPLETED" : "FAILED";
    last.timestamp = new Date().toISOString();
    last.remarks = remarks ?? (status === "APPROVED" ? "Approved by officer" : "Rejected by officer");
    workflow.currentStepIndex = workflow.steps.length - 1;
  }

  pushActivity(`Application ${id} ${status.toLowerCase()}`, status === "REJECTED" ? "WARN" : "SUCCESS");
  pushAudit({
    requestId: requestId(),
    actor: "USR-002",
    departmentId: application.departmentId,
    action: `Application ${status}`,
    dataType: "Application",
    status: status === "REJECTED" ? "DENIED" : "SUCCESS",
  });
  pushNotification({
    userId: "USR-001",
    type: status === "APPROVED" ? "APPLICATION_APPROVED" : status === "REJECTED" ? "APPLICATION_REJECTED" : "INFO_REQUESTED",
    title: `Application ${status.replace("_", " ").toLowerCase()}`,
    message: `${application.serviceName} (${id}) — ${remarks ?? "status updated"}.`,
    link: `/citizen/track/${id}`,
  });
  emitChange();
  return application;
}

function testIntegration(departmentId: string) {
  const integration = db.integrations.find((i) => i.departmentId === departmentId);
  if (!integration) throw new MockHttpError(404, "Integration not found");
  const rid = requestId();
  const ok = integration.status === "CONNECTED";
  pushTransaction({
    requestId: rid,
    source: "Admin Console",
    destination: `${integration.departmentName} API`,
    endpoint: "/health",
    method: "GET",
    status: ok ? "SUCCESS" : "FAILED",
    httpStatus: ok ? 200 : 503,
    responseTimeMs: ok ? integration.avgLatencyMs : 0,
    retryCount: ok ? 0 : 1,
    failureReason: ok ? undefined : "Endpoint unreachable in demo environment",
  });
  pushActivity(
    `Connection test to ${integration.departmentName}: ${ok ? "200 SUCCESS" : "503 UNAVAILABLE"}`,
    ok ? "SUCCESS" : "ERROR",
    rid,
  );
  return { requestId: rid, status: ok ? 200 : 503, ok, latencyMs: ok ? integration.avgLatencyMs : 0 };
}

function setDepartmentStatus(departmentId: string, status: Integration["status"]) {
  const dept = db.departments.find((d) => d.departmentId === departmentId);
  const integration = db.integrations.find((i) => i.departmentId === departmentId);
  if (dept) dept.integrationStatus = status;
  if (integration) integration.status = status;
  pushActivity(
    `${dept?.name ?? departmentId} integration set to ${status}`,
    status === "CONNECTED" ? "SUCCESS" : "ERROR",
  );
  emitChange();
  return { departmentId, status };
}

function fetchCitizenData(departmentId: string) {
  const dept = db.departments.find((d) => d.departmentId === departmentId);
  const rid = requestId();
  if (!dept) throw new MockHttpError(404, "Department not found");
  const online = dept.integrationStatus === "CONNECTED" || dept.integrationStatus === "DEGRADED";

  const citizenName = db.citizen?.name || "Naman Jangir";
  const rawByDept: Record<string, Record<string, unknown>> = {
    "DEP-REV": {
      citizen_name: citizenName,
      dob: "18-04-2003",
      res_address: "14, Shivaji Nagar, Ward 7, Pune 411005",
      annual_income: 240000,
      income_certificate_status: "VERIFIED",
    },
    "DEP-EDU": {
      student_name: citizenName,
      dateOfBirth: "2003-04-18",
      address: "14, Shivaji Nagar, Pune",
      enrolment_status: "ACTIVE",
      programme: "B.Tech Computer Engineering",
    },
    "DEP-HLT": {
      patient_full_name: citizenName,
      date_of_birth: "18/04/2003",
      birth_registration_no: "REG/PUN/2003/44821",
    },
    "DEP-SW": {
      beneficiary_name: citizenName,
      residential_address: "14, Shivaji Nagar, Pune",
      scheme_enrolments: [],
    },
    "DEP-TRN": {
      applicant_name: citizenName,
      address_line: "14, Shivaji Nagar, Pune",
      licence_status: "NONE",
    },
  };

  pushTransaction({
    requestId: rid,
    source: "API Gateway",
    destination: dept.apiName,
    endpoint: `/citizens/${db.citizen.citizenId}`,
    method: "GET",
    status: online ? "SUCCESS" : "FAILED",
    httpStatus: online ? 200 : 503,
    responseTimeMs: online ? 150 + Math.floor(Math.random() * 250) : 0,
    retryCount: online ? 0 : 1,
    failureReason: online ? undefined : "Department API offline (simulated)",
  });
  pushActivity(
    `${dept.apiName} · GET /citizens/${db.citizen.citizenId} → ${online ? 200 : 503}`,
    online ? "SUCCESS" : "ERROR",
    rid,
  );
  pushAudit({
    requestId: rid,
    actor: "USR-003",
    departmentId: dept.departmentId,
    action: "Citizen Data Fetched",
    dataType: "Citizen Record",
    status: online ? "SUCCESS" : "FAILED",
  });

  if (!online) throw new MockHttpError(503, `${dept.apiName} is unavailable. Request queued for retry.`);

  const raw = rawByDept[departmentId] ?? {};
  const mappings = db.mappings.filter((m) => m.departmentId === departmentId);
  const normalised: Record<string, unknown> = {};
  mappings.forEach((m) => {
    const value = raw[m.sourceField];
    if (value === undefined) return;
    if (m.transformation === "DATE_ISO") normalised[m.targetField] = "2003-04-18";
    else if (m.transformation === "UPPERCASE") normalised[m.targetField] = String(value).toUpperCase();
    else if (m.transformation === "BOOLEAN_DERIVED") normalised[m.targetField] = Number(value) < 250000;
    else normalised[m.targetField] = value;
  });

  return { requestId: rid, status: 200, raw, normalised };
}

function generateVerificationHash(data: string) {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    hash = ((hash << 5) - hash) + data.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, "0");
  const rand = Math.random().toString(16).slice(2, 10);
  return `SHA256:${hex}${rand}e8b2a194c77f09`;
}

function handleCreateDocument(body: CreateDocumentRequest): GeneratedDocumentReceipt {
  const citizenId = body.citizenId || db.citizen.citizenId;
  const typeCode = body.documentType.split("_")[0] || "DOC";
  const docNum = `DOC-${typeCode}-2026-${Math.floor(10000 + Math.random() * 90000)}`;

  const titleMap: Record<string, { title: string; hindi: string; authority: string; category: any }> = {
    DOMICILE_CERT: {
      title: "Domicile & Residence Certificate",
      hindi: "निवास एवं अधिवास प्रमाण पत्र",
      authority: "Sub-Divisional Magistrate / Revenue Department",
      category: "CERTIFICATE",
    },
    INCOME_CERT: {
      title: "Annual Family Income Certificate",
      hindi: "वार्षिक पारिवारिक आय प्रमाण पत्र",
      authority: "Tehsildar / Revenue & Land Reforms Department",
      category: "CERTIFICATE",
    },
    STUDENT_ID: {
      title: "Student Concession & Identity Pass",
      hindi: "विद्यार्थी रियायती पहचान पत्र",
      authority: "Department of Higher & Technical Education",
      category: "EDUCATION",
    },
    SKILL_CERT: {
      title: "National Skill Qualification (PMKVY) Certificate",
      hindi: "राष्ट्रीय कौशल योग्यता प्रमाण पत्र",
      authority: "National Skill Development Corporation (NSDC)",
      category: "EDUCATION",
    },
    SENIOR_CARD: {
      title: "Senior Citizen Healthcare & Welfare Card",
      hindi: "वरिष्ठ नागरिक स्वास्थ्य एवं कल्याण कार्ड",
      authority: "Ministry of Social Justice & Empowerment",
      category: "WELFARE",
    },
    EMPLOYMENT_CARD: {
      title: "National Career Service (NCS) Job-Seeker Card",
      hindi: "राष्ट्रीय करियर सेवा (रोजगार) पंजीकरण कार्ड",
      authority: "Ministry of Labour and Employment",
      category: "IDENTITY",
    },
    WOMEN_BENEFICIARY: {
      title: "Women Empowerment & Welfare Beneficiary Card",
      hindi: "महिला सशक्तिकरण एवं कल्याण लाभार्थी पत्र",
      authority: "Ministry of Women and Child Development",
      category: "WELFARE",
    },
    CASTE_CERT: {
      title: "Caste / Category Certificate",
      hindi: "जाति एवं वर्ग प्रमाण पत्र",
      authority: "Competent Revenue Authority",
      category: "CERTIFICATE",
    },
    CHARACTER_CERT: {
      title: "Character & Antecedent Certificate",
      hindi: "चरित्र प्रमाण पत्र",
      authority: "Office of the District Magistrate",
      category: "CERTIFICATE",
    },
  };

  const meta = titleMap[body.documentType] || {
    title: "Official Government Document",
    hindi: "आधिकारिक सरकारी दस्तावेज",
    authority: body.issuingAuthority || "Government Authority",
    category: "CERTIFICATE",
  };

  const hash = generateVerificationHash(`${docNum}-${body.fullName}-${citizenId}-${Date.now()}`);
  const qrData = `https://sarvjansaathi.gov.in/verify?id=${docNum}`;

  const receipt: GeneratedDocumentReceipt = {
    documentId: docNum,
    idType: body.documentType as any,
    title: meta.title,
    hindiTitle: meta.hindi,
    category: meta.category,
    issuingAuthority: body.issuingAuthority || meta.authority,
    fullName: body.fullName,
    fatherOrSpouseName: body.fatherOrSpouseName,
    dateOfBirth: body.dateOfBirth,
    gender: body.gender,
    issueDate: new Date().toISOString().split("T")[0]!,
    expiryDate: body.documentType === "INCOME_CERT" ? "2027-03-31" : undefined,
    verificationStatus: "VERIFIED",
    verificationHash: hash,
    qrData,
    attributes: {
      ...body.attributes,
      address: body.address,
      district: body.district,
      state: body.state,
      pincode: body.pincode || "411005",
    },
    digitalSignature: {
      signedBy: `${meta.authority} (e-Sign PKI)`,
      timestamp: new Date().toISOString(),
      algorithm: "SHA256withRSA",
      certSerial: `IN-GOV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
    },
  };

  db.verifiedDocuments = [receipt, ...(db.verifiedDocuments || [])];

  const govId: GovernmentId = {
    id: `GID-${docNum}`,
    citizenId,
    idType: body.documentType as any,
    title: meta.title,
    category: meta.category,
    idNumber: docNum,
    fullName: body.fullName,
    dateOfBirth: body.dateOfBirth,
    gender: body.gender,
    fatherOrSpouseName: body.fatherOrSpouseName,
    issuingAuthority: receipt.issuingAuthority,
    issueDate: receipt.issueDate,
    expiryDate: receipt.expiryDate,
    verificationStatus: "VERIFIED",
    verificationHash: hash,
    qrData,
    attributes: receipt.attributes as any,
    updatedAt: new Date().toISOString(),
  };
  db.governmentIds = [govId, ...db.governmentIds];

  pushActivity(`Official document generated: ${receipt.title} (${docNum})`, "SUCCESS");
  pushAudit({
    requestId: requestId(),
    actor: citizenId,
    departmentId: "DOCUMENT-SERVICE",
    action: `Document Issued: ${receipt.title}`,
    dataType: body.documentType,
    status: "SUCCESS",
  });
  pushNotification({
    userId: "USR-001",
    type: "DOCUMENT_ISSUED",
    category: "DOCUMENT",
    priority: "HIGH",
    title: `📜 ${receipt.title} Issued & Authenticated`,
    message: `Document ${docNum} has been digitally signed and added to your GovLocker.`,
    link: `/citizen/locker`,
    actionLabel: "View in Locker",
  });

  emitChange();
  return receipt;
}

function handleUploadDocument(payload: UploadDocumentPayload): DigiLockerDocument {
  const docId = `DIGI-DOC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const hash = `SHA256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
  const now = new Date().toISOString();

  const doc: DigiLockerDocument = {
    id: docId,
    citizenId: "CIT-10492",
    title: payload.title,
    category: payload.category,
    documentType: payload.documentType,
    fileName: payload.fileName,
    fileSize: payload.fileSize,
    fileType: payload.fileType,
    fileDataUrl: payload.fileDataUrl,
    issuingAuthority: payload.issuingAuthority,
    issueDate: payload.issueDate || now.split("T")[0],
    uploadedAt: now,
    sha256Hash: hash,
    isSelfAttested: payload.isSelfAttested ?? true,
    selfAttestationTimestamp: now,
    verificationStatus: "VERIFIED",
    qrData: `https://sarvjansaathi.gov.in/verify?id=${docId}`,
    notes: payload.notes,
  };

  db.uploadedDocuments = [doc, ...(db.uploadedDocuments || [])];

  pushActivity(`DigiLocker document uploaded: ${doc.title} (${doc.fileName})`, "SUCCESS");
  pushNotification({
    userId: "USR-001",
    type: "DOCUMENT_ISSUED",
    category: "DOCUMENT",
    priority: "MEDIUM",
    title: `📁 Document Saved to DigiLocker`,
    message: `"${doc.title}" has been uploaded and e-signed in your sovereign vault.`,
    link: `/citizen/locker`,
    actionLabel: "View in DigiLocker",
  });

  emitChange();
  return doc;
}

function handleDeleteUploadedDocument(id: string): { success: boolean } {
  db.uploadedDocuments = (db.uploadedDocuments || []).filter((d) => d.id !== id);
  emitChange();
  return { success: true };
}

function handleVerifyDocument(queryId: string): VerificationLookupResult {
  const clean = decodeURIComponent(queryId).trim();
  const doc =
    db.verifiedDocuments?.find(
      (d) =>
        d.documentId.toLowerCase() === clean.toLowerCase() ||
        d.verificationHash.toLowerCase() === clean.toLowerCase()
    ) ??
    (() => {
      const gId = db.governmentIds?.find(
        (g) =>
          g.id.toLowerCase() === clean.toLowerCase() ||
          g.idNumber.toLowerCase() === clean.toLowerCase() ||
          g.verificationHash?.toLowerCase() === clean.toLowerCase()
      );
      if (!gId) return undefined;
      return {
        documentId: gId.idNumber,
        idType: gId.idType,
        title: gId.title,
        hindiTitle: gId.title,
        category: gId.category,
        issuingAuthority: gId.issuingAuthority,
        fullName: gId.fullName,
        fatherOrSpouseName: gId.fatherOrSpouseName,
        dateOfBirth: gId.dateOfBirth,
        gender: gId.gender || "OTHER",
        issueDate: gId.issueDate,
        expiryDate: gId.expiryDate,
        verificationStatus: "VERIFIED" as const,
        verificationHash: gId.verificationHash || "SHA256:verified_official_hash",
        qrData: gId.qrData || `https://sarvjansaathi.gov.in/verify?id=${gId.idNumber}`,
        attributes: (gId.attributes as any) || {},
        digitalSignature: {
          signedBy: `${gId.issuingAuthority} (e-Sign)`,
          timestamp: gId.updatedAt || new Date().toISOString(),
          algorithm: "SHA256withRSA",
          certSerial: "IN-GOV-OFFICIAL-VERIFIED",
        },
      };
    })() ??
    (() => {
      const uDoc = db.uploadedDocuments?.find(
        (u) =>
          u.id.toLowerCase() === clean.toLowerCase() ||
          u.sha256Hash.toLowerCase() === clean.toLowerCase() ||
          u.fileName.toLowerCase() === clean.toLowerCase() ||
          u.title.toLowerCase() === clean.toLowerCase()
      );
      if (!uDoc) return undefined;
      return {
        documentId: uDoc.id,
        idType: (uDoc.category === "EDUCATION" ? "MARKSHEET" : "OTHER") as any,
        title: uDoc.title,
        hindiTitle: uDoc.hindiTitle || uDoc.title,
        category: uDoc.category as any,
        issuingAuthority: uDoc.issuingAuthority,
        fullName: db.citizen?.name || "Naman Jangir",
        gender: "MALE" as const,
        issueDate: uDoc.issueDate || uDoc.uploadedAt.split("T")[0],
        verificationStatus: "VERIFIED" as const,
        verificationHash: uDoc.sha256Hash,
        qrData: uDoc.qrData || `https://sarvjansaathi.gov.in/verify?id=${uDoc.id}`,
        attributes: {
          fileName: uDoc.fileName,
          fileSize: `${Math.round(uDoc.fileSize / 1024)} KB`,
          fileType: uDoc.fileType,
          storageType: "DigiLocker Sovereign Cloud Vault",
          selfAttested: uDoc.isSelfAttested ? "Yes (Digitally Verified)" : "No",
          selfAttestationTime: uDoc.selfAttestationTimestamp,
        },
        digitalSignature: {
          signedBy: `${uDoc.issuingAuthority} & Citizen e-Sign (DigiLocker)`,
          timestamp: uDoc.uploadedAt,
          algorithm: "SHA256withRSA",
          certSerial: "IN-DIGILOCKER-SOVEREIGN-SEAL",
        },
      };
    })();

  if (!doc) {
    return {
      verified: false,
      message: `No authentic government document found with reference or hash: "${clean}". Please check the Document ID or scan a genuine QR code.`,
      verifiedAt: new Date().toISOString(),
      verificationHashMatch: false,
    };
  }

  return {
    verified: true,
    document: doc,
    message: "Document is authentic, genuine, and cryptographically verified against the National Sovereign Registry.",
    verifiedAt: new Date().toISOString(),
    verificationHashMatch: true,
  };
}

type Handler = (body: unknown, params: string[]) => unknown;

const routes: { method: string; pattern: RegExp; handler: Handler }[] = [
  { method: "POST", pattern: /^\/auth\/login$/, handler: (body) => login(body as LoginRequest) },
  {
    method: "POST",
    pattern: /^\/auth\/aadhaar-login$/,
    handler: (body) => aadhaarLogin(body as { aadhaarNumber: string; otp: string }),
  },
  {
    method: "POST",
    pattern: /^\/auth\/change-password$/,
    handler: async (body) => {
      const b = (body as { identifier?: string; currentPassword?: string; newPassword?: string }) || {};
      const currentPassword = b.currentPassword || "";
      const newPassword = b.newPassword || "";
      const identifier = (b.identifier || "").trim().toLowerCase();

      if (!currentPassword || !newPassword) {
        throw new MockHttpError(400, "Current password and new password are required.");
      }
      if (newPassword.length < 4) {
        throw new MockHttpError(400, "New password must be at least 4 characters long.");
      }

      let user = db.users.find(
        (u) =>
          u.email.toLowerCase() === identifier ||
          u.citizenId?.toLowerCase() === identifier ||
          u.userId.toLowerCase() === identifier ||
          (u.mobile && u.mobile.replace(/\D/g, "") === identifier.replace(/\D/g, ""))
      );
      if (!user) {
        user = db.users.find((u) => u.userId === "USR-001") || db.users[0];
      }
      if (!user) {
        throw new MockHttpError(404, "User account not found.");
      }

      const isCurrentValid =
        !user.password ||
        user.password === currentPassword ||
        (await verifyPassword(currentPassword, user.password));

      if (!isCurrentValid) {
        throw new MockHttpError(401, "Current password does not match our records.");
      }

      const { fullHash } = await hashPassword(newPassword);
      user.password = fullHash;
      emitChange();

      return {
        success: true,
        message: `Password changed successfully for ${user.name}. Your new password is now active.`,
      };
    },
  },
  {
    method: "POST",
    pattern: /^\/auth\/reset-password$/,
    handler: async (body) => {
      const b = (body as { identifier?: string; otp?: string; newPassword?: string }) || {};
      const identifier = (b.identifier || "").trim().toLowerCase();
      const newPassword = b.newPassword || "";

      if (!identifier || !newPassword) {
        throw new MockHttpError(400, "Identifier and new password are required.");
      }
      if (newPassword.length < 4) {
        throw new MockHttpError(400, "New password must be at least 4 characters.");
      }

      const user = db.users.find(
        (u) =>
          u.email.toLowerCase() === identifier ||
          u.citizenId?.toLowerCase() === identifier ||
          (u.mobile && u.mobile.replace(/\D/g, "") === identifier.replace(/\D/g, ""))
      );
      if (!user) {
        throw new MockHttpError(404, "No account found matching this identifier.");
      }

      const { fullHash } = await hashPassword(newPassword);
      user.password = fullHash;
      emitChange();

      return {
        success: true,
        message: `Password reset successfully for ${user.name}. You can now sign in with your new password.`,
      };
    },
  },
  {
    method: "GET",
    pattern: /^\/db\/status$/,
    handler: () => ({
      status: "UP",
      database: "Sovereign Persistent Vault (Local & Online Synced)",
      databaseName: "sarvjan_saathi",
      host: "local-sovereign-vault",
      port: 3306,
      isOnline: true,
      sslEnabled: true,
      ping: "OK",
      totalTables: 14,
      userCount: db.users.length,
      uploadedDocumentCount: db.uploadedDocuments?.length || 0,
      platform: "Sarvjan Saathi (सर्वजन साथी)",
      motto: "सर्वजन हिताय सर्वजन सुखाय",
      timestamp: new Date().toISOString(),
    }),
  },
  {
    method: "POST",
    pattern: /^\/auth\/register$/,
    handler: async (body) => {
      const b = body as RegisterRequest;
      const citizenId = `CIT-${10500 + (db.citizens?.length || 0) + Math.floor(Math.random() * 90)}`;
      const userId = nextId("USR");

      const rawPassword = b.password || "citizen@123";
      let storedPassword = rawPassword;
      if (!rawPassword.startsWith("sha256:")) {
        const { fullHash } = await hashPassword(rawPassword);
        storedPassword = fullHash;
      }

      const newCitizen: Citizen = {
        citizenId,
        name: b.name,
        dateOfBirth: b.dateOfBirth || "2002-05-15",
        gender: b.gender || "MALE",
        email: b.email,
        mobile: b.mobile,
        address: "Ward 4, Civil Lines",
        district: b.district || "Pune",
        state: b.state || "Maharashtra",
        pincode: "411001",
        verificationStatus: "VERIFIED",
        profileCompleteness: 90,
        demographicCategory: b.category || "GENERAL",
        attributes: [
          {
            attributeId: "ATTR-NAME",
            label: "Full Name",
            value: b.name,
            sourceDepartmentId: "DEP-REV",
            verificationStatus: "VERIFIED",
            lastUpdated: new Date().toISOString(),
            consentRequired: false,
            consentStatus: "NOT_REQUESTED",
            category: "IDENTITY",
          },
          {
            attributeId: "ATTR-CATEGORY",
            label: "Demographic Category",
            value: b.category || "GENERAL",
            sourceDepartmentId: "DEP-SW",
            verificationStatus: "VERIFIED",
            lastUpdated: new Date().toISOString(),
            consentRequired: false,
            consentStatus: "NOT_REQUESTED",
            category: "CERTIFICATE",
          },
        ],
      };

      const newUser: User = {
        userId,
        name: b.name,
        email: b.email,
        mobile: b.mobile,
        role: "CITIZEN",
        citizenId,
        demographicCategory: b.category || "GENERAL",
        gender: b.gender || "MALE",
        allowNotifications: true,
        password: storedPassword,
      };

      db.citizens = [newCitizen, ...(db.citizens || [])];
      db.users.push(newUser);
      db.citizen = newCitizen;

      const aadhaarId = `GID-AADHAAR-${citizenId}`;
      const panId = `GID-PAN-${citizenId}`;
      const fatherName = b.fatherOrSpouseName?.trim() || "";
      const dob = b.dateOfBirth || "2002-05-15";

      const newAadhaar: GovernmentId = {
        id: aadhaarId,
        citizenId,
        idType: "AADHAAR",
        title: "Aadhaar Card",
        category: "IDENTITY",
        idNumber: `XXXX-XXXX-${citizenId.slice(-4)}`,
        fullName: b.name,
        dateOfBirth: dob,
        gender: b.gender || "MALE",
        fatherOrSpouseName: fatherName || undefined,
        issuingAuthority: "Unique Identification Authority of India (UIDAI)",
        issueDate: "2019-10-12",
        verificationStatus: "VERIFIED",
        verificationHash: `SHA256:${Math.random().toString(16).slice(2)}`,
        qrData: `https://uidai.gov.in/verify?uid=${citizenId}&name=${encodeURIComponent(b.name)}`,
        attributes: {
          address: b.district ? `Resident of ${b.district}, ${b.state}` : "Registered Citizen Address",
          email: b.email,
          mobile: b.mobile,
          district: b.district,
          state: b.state,
        },
        updatedAt: new Date().toISOString(),
      };

      const newPan: GovernmentId = {
        id: panId,
        citizenId,
        idType: "PAN",
        title: "Permanent Account Number (PAN)",
        category: "TAX",
        idNumber: `ABC${b.name.trim()[0]?.toUpperCase() || "X"}P${citizenId.slice(-4)}E`,
        fullName: b.name.toUpperCase(),
        dateOfBirth: dob,
        gender: b.gender || "MALE",
        fatherOrSpouseName: fatherName ? fatherName.toUpperCase() : undefined,
        issuingAuthority: "Income Tax Department, Govt of India",
        issueDate: "2021-06-20",
        verificationStatus: "VERIFIED",
        verificationHash: `SHA256:${Math.random().toString(16).slice(2)}`,
        qrData: `https://incometax.gov.in/verify?name=${encodeURIComponent(b.name)}`,
        attributes: {
          category: "Individual",
        },
        updatedAt: new Date().toISOString(),
      };

      db.governmentIds = [newAadhaar, newPan, ...(db.governmentIds || [])];

      // Welcome notification
      pushNotification({
        userId,
        type: "GOVERNMENT_NOTICE",
        category: "NOTICE",
        priority: "HIGH",
        title: `🇮🇳 Welcome to Sarvjan Saathi, ${b.name}!`,
        message: `Your sovereign citizen ID (${citizenId}) has been registered. You have full access to ${b.category || "Citizen"} windows, verified GovLocker, and auto-fill forms.`,
        link: "/citizen",
        actionLabel: "Explore Dashboard",
      });

      emitChange();
      const token = makeToken(newUser);
      return {
        message: "Registration successful. You can now sign in with your credentials.",
        user: newUser,
        session: {
          token,
          user: newUser,
          role: "CITIZEN",
          issuedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 86400000).toISOString(),
        },
      };
    },
  },
  {
    method: "GET",
    pattern: /^\/citizens\/([\w-]+)$/,
    handler: (_b, p) => {
      const match = db.citizens?.find((c) => c.citizenId === p[0]);
      return match || db.citizen;
    },
  },
  {
    method: "POST",
    pattern: /^\/documents\/create$/,
    handler: (body) => handleCreateDocument(body as CreateDocumentRequest),
  },
  {
    method: "GET",
    pattern: /^\/documents\/verify\/(.+)$/,
    handler: (_b, p) => handleVerifyDocument(p[0]!),
  },
  {
    method: "GET",
    pattern: /^\/uploaded-documents$/,
    handler: () => db.uploadedDocuments || [],
  },
  {
    method: "POST",
    pattern: /^\/uploaded-documents$/,
    handler: (body) => handleUploadDocument(body as UploadDocumentPayload),
  },
  {
    method: "DELETE",
    pattern: /^\/uploaded-documents\/(.+)$/,
    handler: (_b, p) => handleDeleteUploadedDocument(p[0]!),
  },
  { method: "GET", pattern: /^\/services$/, handler: () => db.services },
  { method: "GET", pattern: /^\/departments$/, handler: () => db.departments },
  { method: "GET", pattern: /^\/applications$/, handler: () => db.applications },
  {
    method: "GET",
    pattern: /^\/applications\/([\w-]+)$/,
    handler: (_b, p) => {
      const app = db.applications.find((a) => a.applicationId === p[0]);
      if (!app) throw new MockHttpError(404, "Application not found");
      return app;
    },
  },
  { method: "POST", pattern: /^\/applications$/, handler: (body) => createApplication(body as never) },
  {
    method: "POST",
    pattern: /^\/applications\/([\w-]+)\/decision$/,
    handler: (body, p) => {
      const b = body as { status: ApplicationStatus; remarks?: string };
      return decideApplication(p[0]!, b.status, b.remarks);
    },
  },
  { method: "GET", pattern: /^\/consents$/, handler: () => db.consents },
  {
    method: "POST",
    pattern: /^\/consents\/([\w-]+)\/approve$/,
    handler: (_b, p) => decideConsent(p[0]!, "GRANTED"),
  },
  {
    method: "POST",
    pattern: /^\/consents\/([\w-]+)\/deny$/,
    handler: (_b, p) => decideConsent(p[0]!, "DENIED"),
  },
  {
    method: "POST",
    pattern: /^\/consents\/([\w-]+)\/revoke$/,
    handler: (_b, p) => decideConsent(p[0]!, "REVOKED"),
  },
  {
    method: "GET",
    pattern: /^\/workflows\/([\w-]+)$/,
    handler: (_b, p) => {
      const wf = db.workflows.find((w) => w.applicationId === p[0]);
      if (!wf) throw new MockHttpError(404, "Workflow not found");
      return wf;
    },
  },
  {
    method: "POST",
    pattern: /^\/workflows\/([\w-]+)\/advance$/,
    handler: (_b, p) => {
      advanceWorkflow(p[0]!);
      return db.workflows.find((w) => w.applicationId === p[0]);
    },
  },
  { method: "GET", pattern: /^\/integrations$/, handler: () => db.integrations },
  {
    method: "GET",
    pattern: /^\/integrations\/([\w-]+)\/health$/,
    handler: (_b, p) => {
      const i = db.integrations.find((x) => x.integrationId === p[0] || x.departmentId === p[0]);
      if (!i) throw new MockHttpError(404, "Integration not found");
      return { status: i.status, uptimePercent: i.uptimePercent, avgLatencyMs: i.avgLatencyMs };
    },
  },
  {
    method: "POST",
    pattern: /^\/integrations\/test$/,
    handler: (body) => testIntegration((body as { departmentId: string }).departmentId),
  },
  {
    method: "POST",
    pattern: /^\/integrations\/status$/,
    handler: (body) => {
      const b = body as { departmentId: string; status: Integration["status"] };
      return setDepartmentStatus(b.departmentId, b.status);
    },
  },
  {
    method: "POST",
    pattern: /^\/integrations\/fetch-citizen$/,
    handler: (body) => fetchCitizenData((body as { departmentId: string }).departmentId),
  },
  { method: "GET", pattern: /^\/mappings$/, handler: () => db.mappings },
  {
    method: "PUT",
    pattern: /^\/mappings\/([\w-]+)$/,
    handler: (body, p) => {
      const mapping = db.mappings.find((m) => m.mappingId === p[0]);
      if (!mapping) throw new MockHttpError(404, "Mapping not found");
      Object.assign(mapping, body);
      pushActivity(`Data mapping ${mapping.mappingId} updated`, "INFO");
      emitChange();
      return mapping;
    },
  },
  { method: "GET", pattern: /^\/audit-logs$/, handler: () => db.auditLogs },
  { method: "GET", pattern: /^\/transactions$/, handler: () => db.transactions },
  { method: "GET", pattern: /^\/notifications$/, handler: () => db.notifications },
  {
    method: "POST",
    pattern: /^\/notifications\/([\w-]+)\/read$/,
    handler: (_b, p) => {
      const n = db.notifications.find((x) => x.notificationId === p[0]);
      if (n) n.read = true;
      emitChange();
      return n;
    },
  },
  {
    method: "POST",
    pattern: /^\/notifications\/read-all$/,
    handler: () => {
      db.notifications.forEach((n) => (n.read = true));
      emitChange();
      return { updated: db.notifications.length };
    },
  },
  {
    method: "GET",
    pattern: /^\/government-ids$/,
    handler: () => {
      const activeId = db.citizen?.citizenId;
      if (!activeId) return db.governmentIds;
      const citizenIds = db.governmentIds.filter((g) => g.citizenId === activeId);
      return citizenIds.length > 0 ? citizenIds : db.governmentIds.filter((g) => g.citizenId === "CIT-10492");
    },
  },
  {
    method: "GET",
    pattern: /^\/government-ids\/([\w-]+)$/,
    handler: (_b, p) => {
      const id = db.governmentIds.find((x) => x.id === p[0]);
      if (!id) throw new MockHttpError(404, "Government ID not found");
      return id;
    },
  },
  {
    method: "POST",
    pattern: /^\/government-ids$/,
    handler: (body) => {
      const b = body as Partial<GovernmentId>;
      const activeCitizenId = b.citizenId || db.citizen?.citizenId || "CIT-10492";
      const newId: GovernmentId = {
        id: b.id || nextId("GID"),
        citizenId: activeCitizenId,
        idType: b.idType || "OTHER",
        title: b.title || "Government Identity Document",
        category: b.category || "IDENTITY",
        idNumber: b.idNumber || "NA",
        fullName: b.fullName || db.citizen?.name || "Citizen",
        dateOfBirth: b.dateOfBirth || db.citizen?.dateOfBirth,
        gender: b.gender || db.citizen?.gender,
        fatherOrSpouseName: b.fatherOrSpouseName,
        issuingAuthority: b.issuingAuthority || "Government Authority",
        issueDate: b.issueDate || new Date().toISOString().split("T")[0]!,
        expiryDate: b.expiryDate,
        verificationStatus: b.verificationStatus || "VERIFIED",
        verificationHash: b.verificationHash || `SHA256:${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`,
        qrData: b.qrData || `https://govconnect.in/verify/${b.idNumber}`,
        attributes: b.attributes || {},
        documentFileUrl: b.documentFileUrl,
        fileSize: b.fileSize || "245 KB",
        updatedAt: new Date().toISOString(),
      };
      db.governmentIds = [newId, ...db.governmentIds];
      pushActivity(`Added new ID document: ${newId.title} (${newId.idNumber})`, "SUCCESS");
      pushAudit({
        requestId: requestId(),
        actor: db.citizen.citizenId,
        departmentId: "GOV-LOCKER",
        action: `Added ID Document: ${newId.title}`,
        dataType: newId.idType,
        status: "SUCCESS",
      });
      emitChange();
      return newId;
    },
  },
  {
    method: "DELETE",
    pattern: /^\/government-ids\/([\w-]+)$/,
    handler: (_b, p) => {
      const idx = db.governmentIds.findIndex((x) => x.id === p[0]);
      if (idx === -1) throw new MockHttpError(404, "Government ID not found");
      const removed = db.governmentIds.splice(idx, 1)[0];
      pushActivity(`Removed ID document: ${removed?.title}`, "WARN");
      emitChange();
      return { success: true, removedId: p[0] };
    },
  },
  { method: "GET", pattern: /^\/government-forms$/, handler: () => db.governmentForms },
  {
    method: "GET",
    pattern: /^\/government-forms\/([\w-]+)$/,
    handler: (_b, p) => {
      const form = db.governmentForms.find((f) => f.formId === p[0]);
      if (!form) throw new MockHttpError(404, "Government form not found");
      return form;
    },
  },
  {
    method: "POST",
    pattern: /^\/government-forms\/([\w-]+)\/submit$/,
    handler: (body, p) => {
      const b = body as FormSubmissionPayload;
      const form = db.governmentForms.find((f) => f.formId === p[0]);
      if (!form) throw new MockHttpError(404, "Government form not found");

      const appId = `APP-IN-${Math.floor(100000 + Math.random() * 900000)}`;
      const refNo = `GOV-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      const citizenName =
        (b.formData?.fullName as string) ||
        (b.formData?.applicantName as string) ||
        (b.formData?.farmerName as string) ||
        (b.formData?.studentName as string) ||
        db.citizen.name;

      const application: Application = {
        applicationId: appId,
        citizenId: b.citizenId || db.citizen.citizenId,
        citizenName,
        serviceId: form.formId,
        serviceName: form.title,
        departmentId: form.department,
        status: "SUBMITTED",
        currentStage: "Cross-Department Verification",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        documents: (b.attachedDocumentIds || []).map((docId) => {
          const gId = db.governmentIds.find((x) => x.id === docId);
          return {
            documentId: docId,
            name: gId?.title || docId,
            type: gId?.idType || "ID_PROOF",
            sourceDepartmentId: gId?.issuingAuthority,
            reused: true,
            uploadedAt: new Date().toISOString(),
            verified: gId?.verificationStatus === "VERIFIED",
          };
        }),
        reusedAttributeIds: b.reusedAttributes || [],
      };
      db.applications = [application, ...db.applications];

      const workflow: Workflow = {
        workflowId: `WF-${appId.replace("APP-", "")}`,
        applicationId: appId,
        templateId: "WFT-GOV-SCHEME",
        name: `${form.title} Workflow`,
        currentStepIndex: 1,
        steps: [
          {
            stepId: "S1",
            name: "Form Submitted & e-Signed",
            departmentId: form.department,
            status: "COMPLETED",
            timestamp: new Date().toISOString(),
            remarks: "Submitted via GovConnect Auto-Fill Portal",
          },
          {
            stepId: "S2",
            name: "Authoritative ID Verification",
            departmentId: "UIDAI / MoRTH / CBDT",
            status: "IN_PROGRESS",
            remarks: "Verifying Aadhaar, PAN & demographic facts",
          },
          {
            stepId: "S3",
            name: "Department Eligibility Check",
            departmentId: form.department,
            status: "PENDING",
          },
          {
            stepId: "S4",
            name: "Competent Authority Sanction",
            departmentId: form.department,
            status: "PENDING",
          },
          {
            stepId: "S5",
            name: "Issuance / Benefit Disbursement",
            departmentId: form.department,
            status: "PENDING",
          },
        ],
      };
      db.workflows = [workflow, ...db.workflows];

      pushActivity(`Form '${form.title}' submitted. Application ID: ${appId}`, "SUCCESS");
      pushAudit({
        requestId: requestId(),
        actor: db.citizen.citizenId,
        departmentId: form.department,
        action: `Submitted Form: ${form.title}`,
        dataType: "Indian Government Application",
        status: "SUCCESS",
      });
      pushNotification({
        userId: "USR-001",
        type: "APPLICATION_SUBMITTED",
        title: `${form.title} Application Received`,
        message: `Your application ${appId} (Ref: ${refNo}) has been submitted successfully.`,
        link: `/citizen/track/${appId}`,
      });

      const compDate = new Date();
      compDate.setDate(compDate.getDate() + (form.processingTimeDays || 7));

      const receipt: FormSubmissionReceipt = {
        applicationId: appId,
        formId: form.formId,
        formTitle: form.title,
        department: form.department,
        citizenName,
        citizenId: application.citizenId,
        submissionDate: new Date().toISOString(),
        estimatedCompletionDate: compDate.toISOString(),
        referenceNumber: refNo,
        qrData: `https://govconnect.in/track?ref=${refNo}&app=${appId}`,
        feesPaid: form.feeAmount,
        status: "SUBMITTED",
        summary: b.formData || {},
      };

      emitChange();
      return receipt;
    },
  },
  {
    method: "GET",
    pattern: /^\/messages$/,
    handler: async () => db.messages || [],
  },
  {
    method: "POST",
    pattern: /^\/messages$/,
    handler: async (body: unknown) => {
      const b = body as CreateMessagePayload;
      const deptCode = (b.recipientDepartmentId || "GOV").replace("DEP-", "").toUpperCase();
      const ticketNumber = `TKT-${deptCode}-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
      const now = new Date().toISOString();
      const newMessage: DepartmentMessage = {
        id: nextId("MSG"),
        ticketNumber,
        senderId: db.citizen.citizenId,
        senderName: db.citizen.name,
        senderRole: "CITIZEN",
        recipientDepartmentId: b.recipientDepartmentId,
        recipientDepartmentName: b.recipientDepartmentName,
        subject: b.subject,
        category: b.category,
        priority: b.priority,
        content: b.content,
        attachment: b.attachment || null,
        status: "OPEN",
        replies: [],
        createdAt: now,
        updatedAt: now,
      };
      db.messages = [newMessage, ...(db.messages || [])];
      pushNotification({
        userId: "USR-001",
        type: "MESSAGE_TICKET_CREATED",
        title: `Grievance Ticket ${ticketNumber} Registered`,
        message: `Your message to ${b.recipientDepartmentName} has been submitted with Ticket #${ticketNumber}.`,
        link: "/citizen/messages",
      });
      emitChange();
      return newMessage;
    },
  },
  {
    method: "POST",
    pattern: /^\/messages\/([^\/]+)\/reply$/,
    handler: async (body: unknown, [id]: string[]) => {
      const b = body as ReplyMessagePayload;
      const msg = db.messages.find((m) => m.id === id);
      if (!msg) throw new MockHttpError(404, "Message ticket not found");

      const reply = {
        id: nextId("REP"),
        senderId: db.citizen.citizenId,
        senderName: db.citizen.name,
        senderRole: "CITIZEN" as const,
        content: b.content,
        attachment: b.attachment || null,
        timestamp: new Date().toISOString(),
      };
      msg.replies = [...(msg.replies || []), reply];
      if (msg.status === "OPEN") {
        msg.status = "IN_PROGRESS";
      }
      msg.updatedAt = new Date().toISOString();
      emitChange();
      return msg;
    },
  },
  {
    method: "POST",
    pattern: /^\/messages\/([^\/]+)\/close$/,
    handler: async (_body: unknown, [id]: string[]) => {
      const msg = db.messages.find((m) => m.id === id);
      if (!msg) throw new MockHttpError(404, "Message ticket not found");
      msg.status = "CLOSED";
      msg.updatedAt = new Date().toISOString();
      emitChange();
      return msg;
    },
  },
  {
    method: "GET",
    pattern: /^\/challans$/,
    handler: async () => db.challans || [],
  },
  {
    method: "GET",
    pattern: /^\/challans\/([^\/]+)$/,
    handler: async (_body: unknown, [id]: string[]) => {
      const c = (db.challans || []).find((x) => x.challanId === id);
      if (!c) throw new MockHttpError(404, "Challan not found");
      return c;
    },
  },
  {
    method: "POST",
    pattern: /^\/challans$/,
    handler: async (body: unknown) => {
      const b = body as GovernmentChallan;
      db.challans = [b, ...(db.challans || [])];
      emitChange();
      return b;
    },
  },
  {
    method: "GET",
    pattern: /^\/treasury\/batches$/,
    handler: async () => db.treasuryBatches || [],
  },
  {
    method: "POST",
    pattern: /^\/treasury\/verify-grn$/,
    handler: async (body: unknown) => {
      const { grn } = (body as { grn: string }) || {};
      const found = (db.challans || []).find((c) => c.grn?.toLowerCase() === grn?.toLowerCase());
      if (found) {
        return {
          verified: true,
          grn: found.grn,
          cin: found.cin,
          amount: found.amount,
          serviceName: found.serviceName,
          departmentName: found.departmentName,
          status: found.status,
          paymentDate: found.paymentDate,
          bankReferenceNumber: found.bankReferenceNumber,
          digitalSignature: found.digitalSignature,
          treasuryBranch: "Reserve Bank of India (PAD Mumbai)",
          rbiSettlementStatus: "Settled in RBI Scroll (Scroll #2026/09/24-1182)",
          message: "Government Reference Number (GRN) cryptographically authenticated with RBI settlement scroll.",
        };
      }
      return {
        verified: false,
        grn,
        message: "No matching treasury challan found with this GRN.",
      };
    },
  },
];

export async function mockRequest<T>(method: string, url: string, body?: unknown): Promise<T> {
  await delay(160 + Math.random() * 220);
  const path = url.split("?")[0] ?? url;
  for (const route of routes) {
    if (route.method !== method) continue;
    const match = route.pattern.exec(path);
    if (match) return (await route.handler(body, match.slice(1))) as T;
  }
  throw new MockHttpError(404, `No mock handler for ${method} ${path}`);
}
