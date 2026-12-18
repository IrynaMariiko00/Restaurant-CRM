import type { BaseResponse } from "./auth";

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

export type RefundStatus =
  | "REQUESTED"
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "UNKNOWN";

export interface Refund {
  id: number;
  paymentId: number;
  status: RefundStatus;
  amount: number;
  currency: "UAH" | "EUR" | null;
  providerRefundId: string | null;
  error: string | null;
  reason: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface RefundRequest {
  reason: string;
  confirmCashReturned?: boolean;
}

export type PaymentResolutionAction = "CONFIRM_NOT_CHARGED" | "ACKNOWLEDGE";

export interface ResolvePaymentRequest {
  action: PaymentResolutionAction;
  evidence: string;
}

export interface LinkInvoiceRequest {
  invoiceId: string;
}

export interface PaymentRequest {
  orderItemsIds: number[];
  tipAmount?: number;
}

export interface PaymentListParams {
  page?: number;
  size?: number;
  sort?: string;
}

export interface PaymentListData {
  items: Payment[];
  meta: { page: number; size: number; total: number };
}

export type RefundResponse = BaseResponse<Refund>;
export type PaymentResponse = BaseResponse<Payment>;
export type PaymentListResponse = BaseResponse<PaymentListData>;
