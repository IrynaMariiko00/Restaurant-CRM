import type {
  PaymentListParams,
  PaymentListResponse,
  LinkInvoiceRequest,
  PaymentRequest,
  PaymentResponse,
  RefundRequest,
  RefundResponse,
  ResolvePaymentRequest,
} from "@/types/payment";
import { api } from "./api";

export const paymentsApi = {
  createPayment: async (data: PaymentRequest): Promise<PaymentResponse> => {
    const response = await api.post("/payments", data);
    return response.data;
  },

  syncPayment: async (id: number): Promise<PaymentResponse> => {
    const response = await api.post(`/payments/${id}/sync`);
    return response.data;
  },

  getPayments: async (
    params?: PaymentListParams,
  ): Promise<PaymentListResponse> => {
    const response = await api.get("/payments", { params });
    return response.data;
  },

  getPayment: async (id: number): Promise<PaymentResponse> => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  },

  getReconciliationPayments: async (
    params?: PaymentListParams,
  ): Promise<PaymentListResponse> => {
    const response = await api.get("/payments/reconciliation", { params });
    return response.data;
  },

  resolvePayment: async (
    id: number,
    data: ResolvePaymentRequest,
  ): Promise<PaymentResponse> => {
    const response = await api.post(`/payments/${id}/resolution`, data);
    return response.data;
  },

  linkInvoice: async (
    id: number,
    data: LinkInvoiceRequest,
  ): Promise<PaymentResponse> => {
    const response = await api.post(`/payments/${id}/invoice`, data);
    return response.data;
  },

  getRefund: async (id: number): Promise<RefundResponse> => {
    const response = await api.get(`/payments/${id}/refund`);
    return response.data;
  },

  createRefund: async (
    id: number,
    data: RefundRequest,
  ): Promise<RefundResponse> => {
    const response = await api.post(`/payments/${id}/refund`, data);
    return response.data;
  },

  syncRefund: async (
    id: number,
    providerRefundId?: string,
  ): Promise<RefundResponse> => {
    const response = await api.post(`/payments/${id}/refund/sync`, null, {
      params: providerRefundId ? { providerRefundId } : undefined,
    });
    return response.data;
  },

  retryRefund: async (id: number): Promise<RefundResponse> => {
    const response = await api.post(`/payments/${id}/refund/retry`);
    return response.data;
  },
};
