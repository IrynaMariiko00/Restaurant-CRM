export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";
export type PaymentMethod = "ONLINE" | "CASH";
export type PaymentProvider = "MONOBANK" | "STRIPE";

export interface Payment {
  paymentId: number;
  orderId: number;
  payerGuestId: number;
  providerType: PaymentProvider | null;
  invoiceId: string | null;
  pageUrl: string | null;
  status: PaymentStatus;
  orderAmount: number;
  tipAmount: number;
  createdAt: string;
  completedAt: string | null;
  currency: "UAH" | "EUR" | null;
  method: PaymentMethod;
  reconstructed: boolean;
  reconciliationIssue: string | null;
  lastSyncError: string | null;
  resolutionNote: string | null;
  refundStatus: "REQUESTED" | "PENDING" | "SUCCEEDED" | "FAILED" | "UNKNOWN" | null;
}
