export type PaymentMode =
  | "UPI"
  | "NET_BANKING"
  | "RUPAY_CARD"
  | "BHARATKOSH"
  | "TREASURY_CHALLAN";

export type PaymentStatus = "SUCCESS" | "PENDING" | "FAILED" | "REFUNDED" | "SETTLED";

export interface GovernmentChallan {
  challanId: string;
  grn: string; // Government Reference Number
  cin: string; // Challan Identification Number
  applicationId: string;
  formId?: string | undefined;
  serviceName: string;
  departmentId: string;
  departmentName: string;
  ministry: string;
  headOfAccount: string; // e.g. "0070-60-800-01 Fees and Other Receipts"
  ddoCode: string; // Drawing & Disbursing Officer code
  treasuryCode: string;
  citizenId: string;
  citizenName: string;
  citizenMobile?: string | undefined;
  amount: number;
  convenienceFee: number;
  totalPaid: number;
  paymentMode: PaymentMode;
  bankName?: string | undefined;
  bankReferenceNumber: string;
  paymentDate: string;
  status: PaymentStatus;
  qrData: string;
  digitalSignature: string; // SHA-256 HMAC or RSA sign
}

export interface TreasurySettlementBatch {
  batchId: string;
  date: string;
  departmentId: string;
  departmentName: string;
  headOfAccount: string;
  totalChallans: number;
  grossAmount: number;
  settlementStatus: "SETTLED" | "IN_PROGRESS" | "RECONCILED";
  rbiScrollReference: string;
  treasuryScrollNumber: string;
}
