import type {
  ReviewEligibilityResponse,
  ReviewInvitationResponse,
  ReviewListParams,
  ReviewListResponse,
  ReviewRequest,
  ReviewResponse,
} from "@/types/review";
import { api } from "./api";

export const reviewsApi = {
  createReview: async (data: ReviewRequest): Promise<ReviewResponse> => {
    const response = await api.post("/reviews", data);
    return response.data;
  },

  getReviews: async (
    params?: ReviewListParams,
  ): Promise<ReviewListResponse> => {
    const response = await api.get("/reviews", { params });
    return response.data;
  },

  getInvitation: async (
    paymentId: number,
  ): Promise<ReviewInvitationResponse> => {
    const response = await api.get(`/reviews/invitations/${paymentId}`);
    return response.data;
  },

  checkEligibility: async (
    paymentId: number,
    token?: string,
  ): Promise<ReviewEligibilityResponse> => {
    const response = await api.get("/reviews/eligibility", {
      params: { paymentId, token },
    });
    return response.data;
  },
};
