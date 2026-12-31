/**
 * Persistent backend state.
 *
 * Persists to localStorage so applications, IDs, consents, and activities
 * survive page reloads and browser sessions.
 */
import type {
  Application,
  ApiTransaction,
  AuditLog,
  Citizen,
  Consent,
  Department,
  FieldMapping,
  GovernmentId,
  IndianGovernmentForm,
  Integration,
  AppNotification,
  Workflow,
  DigiLockerDocument,
  DepartmentMessage,
  GovernmentChallan,
  TreasurySettlementBatch,
  User,
  GeneratedDocumentReceipt,
} from "@/types";
import * as seed from "./data";
import {
  loadDatabase,
  saveDatabase,
  resetPersistentDatabase,
  defaultGovernmentIds,
  defaultGovernmentForms,
  defaultNotifications,
  defaultVerifiedDocuments,
  defaultUploadedDocuments,
  defaultDepartmentMessages,
} from "@/services/db";

export interface ActivityEvent {
  id: string;
  timestamp: string;
  message: string;
  level: "INFO" | "SUCCESS" | "WARN" | "ERROR";
  requestId?: string | undefined;
}

export interface Db {
  departments: Department[];
  services: typeof seed.services;
  citizen: Citizen;
  citizens: Citizen[];
  users: User[];
  applications: Application[];
  workflows: Workflow[];
  consents: Consent[];
  integrations: Integration[];
  mappings: FieldMapping[];
  auditLogs: AuditLog[];
  transactions: ApiTransaction[];
  notifications: AppNotification[];
  governmentIds: GovernmentId[];
  governmentForms: IndianGovernmentForm[];
  verifiedDocuments: GeneratedDocumentReceipt[];
  uploadedDocuments: DigiLockerDocument[];
  messages: DepartmentMessage[];
  challans: GovernmentChallan[];
  treasuryBatches: TreasurySettlementBatch[];
  activity: ActivityEvent[];
}

const loaded = loadDatabase();

export const db: Db = {
  ...loaded,
  citizens: loaded.citizens?.length ? loaded.citizens : [seed.citizen],
  governmentIds: loaded.governmentIds?.length ? loaded.governmentIds : defaultGovernmentIds,
  governmentForms: loaded.governmentForms?.length ? loaded.governmentForms : defaultGovernmentForms,
  notifications: loaded.notifications?.length ? loaded.notifications : defaultNotifications,
  verifiedDocuments: loaded.verifiedDocuments?.length ? loaded.verifiedDocuments : defaultVerifiedDocuments,
  uploadedDocuments: loaded.uploadedDocuments?.length ? loaded.uploadedDocuments : defaultUploadedDocuments,
  messages: loaded.messages?.length ? loaded.messages : defaultDepartmentMessages,
  challans: (loaded as any).challans?.length ? (loaded as any).challans : seed.defaultChallans,
  treasuryBatches: (loaded as any).treasuryBatches?.length ? (loaded as any).treasuryBatches : seed.defaultTreasuryBatches,
  activity: [],
};

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitChange() {
  saveDatabase(db);
  listeners.forEach((l) => l());
}

export function resetDb() {
  const fresh = resetPersistentDatabase();
  Object.assign(db, fresh);
  db.activity = [];
  emitChange();
}

let counter = 0;
export const nextId = (prefix: string) => `${prefix}-${(++counter).toString().padStart(4, "0")}`;

export const requestId = () =>
  `REQ-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;

export function pushActivity(
  message: string,
  level: ActivityEvent["level"] = "INFO",
  reqId?: string,
) {
  db.activity = [
    {
      id: nextId("EVT"),
      timestamp: new Date().toISOString(),
      message,
      level,
      requestId: reqId,
    },
    ...db.activity,
  ].slice(0, 80);
  emitChange();
}

export function pushAudit(entry: Omit<AuditLog, "auditId" | "timestamp">) {
  db.auditLogs = [
    { auditId: nextId("AUD"), timestamp: new Date().toISOString(), ...entry },
    ...db.auditLogs,
  ];
  emitChange();
}

export function pushTransaction(entry: Omit<ApiTransaction, "transactionId" | "timestamp">) {
  db.transactions = [
    { transactionId: nextId("TRX"), timestamp: new Date().toISOString(), ...entry },
    ...db.transactions,
  ].slice(0, 120);
  emitChange();
}

export function pushNotification(entry: Omit<AppNotification, "notificationId" | "createdAt" | "read">) {
  db.notifications = [
    { notificationId: nextId("NTF"), createdAt: new Date().toISOString(), read: false, ...entry },
    ...db.notifications,
  ];
  emitChange();
}

export function removeNotification(id: string) {
  db.notifications = db.notifications.filter((n) => n.notificationId !== id);
  emitChange();
}

export function markNotificationRead(id: string) {
  const n = db.notifications.find((x) => x.notificationId === id);
  if (n) {
    n.read = true;
    emitChange();
  }
}

export function markAllNotificationsRead(userId?: string) {
  db.notifications.forEach((n) => {
    if (!userId || n.userId === userId) {
      n.read = true;
    }
  });
  emitChange();
}

export function pushChallan(challan: GovernmentChallan) {
  db.challans = [challan, ...(db.challans || [])];
  emitChange();
}

export const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));
