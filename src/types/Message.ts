export interface MessageAttachment {
  name: string;
  size: number;
  type: string;
  dataUrl?: string;
  hash: string;
}

export interface MessageReply {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "CITIZEN" | "OFFICER" | "ADMIN";
  departmentName?: string;
  content: string;
  attachment?: MessageAttachment | null;
  timestamp: string;
}

export interface DepartmentMessage {
  id: string;
  ticketNumber: string;
  senderId: string;
  senderName: string;
  senderRole: "CITIZEN" | "OFFICER" | "ADMIN";
  recipientDepartmentId: string;
  recipientDepartmentName: string;
  subject: string;
  category: "GRIEVANCE" | "ENQUIRY" | "DOCUMENT_ISSUE" | "SCHEME_HELP" | "GENERAL";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  content: string;
  attachment?: MessageAttachment | null;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  replies: MessageReply[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateMessagePayload {
  recipientDepartmentId: string;
  recipientDepartmentName: string;
  subject: string;
  category: "GRIEVANCE" | "ENQUIRY" | "DOCUMENT_ISSUE" | "SCHEME_HELP" | "GENERAL";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  content: string;
  attachment?: MessageAttachment | null;
}

export interface ReplyMessagePayload {
  content: string;
  attachment?: MessageAttachment | null;
}
