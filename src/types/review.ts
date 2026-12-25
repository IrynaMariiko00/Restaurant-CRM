import type { BaseResponse } from "./auth";

export interface Review {
  id: number;
  orderId: number;
  guestId: number;
  paymentId: number;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ReviewRequest {
  paymentId: number;
  rating: number;
  comment?: string;
  token?: string;
}

export interface ReviewInvitation {
  paymentId: number;
  url: string;
}

export interface ReviewListData {
  items: Review[];
  meta: { page: number; size: number; total: number };
}

export interface ReviewListParams {
  page?: number;
  size?: number;
  sort?: string;
}

export type ReviewResponse = BaseResponse<Review>;
export type ReviewListResponse = BaseResponse<ReviewListData>;
export type ReviewInvitationResponse = BaseResponse<ReviewInvitation>;
export type ReviewEligibilityResponse = BaseResponse<boolean>;
