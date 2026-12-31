export type NotificationType =
  | "APPLICATION_SUBMITTED"
  | "CONSENT_REQUESTED"
  | "CONSENT_APPROVED"
  | "VERIFICATION_COMPLETED"
  | "APPLICATION_APPROVED"
  | "APPLICATION_REJECTED"
  | "API_FAILURE"
  | "INFO_REQUESTED"
  | "SCHOLARSHIP_ALERT"
  | "GOVERNMENT_NOTICE"
  | "EXAM_JOB_ALERT"
  | "DOCUMENT_ISSUED";

export type NotificationCategory =
  | "SCHOLARSHIP"
  | "NOTICE"
  | "EXAM_JOB"
  | "APPLICATION"
  | "DOCUMENT"
  | "SYSTEM";

export interface AppNotification {
  notificationId: string;
  userId: string;
  type: NotificationType;
  category?: NotificationCategory | undefined;
  priority?: "HIGH" | "NORMAL" | "URGENT" | undefined;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  link?: string | undefined;
  actionLabel?: string | undefined;
}
