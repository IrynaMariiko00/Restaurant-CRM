import type {
  PaymentListParams,
  PaymentListResponse,
  PaymentRequest,
  PaymentResponse,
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
};
