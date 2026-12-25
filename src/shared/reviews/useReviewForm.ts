import { useState } from "react";
import { useTranslation } from "react-i18next";
import { reviewsApi } from "@/api/reviews";

type UseReviewFormParams = {
  paymentId: number;
  token?: string;
  onSubmitted: () => void;
};

export function useReviewForm({
  paymentId,
  token,
  onSubmitted,
}: UseReviewFormParams) {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    const response = await reviewsApi.createReview({
      paymentId,
      rating,
      comment: comment.trim() || undefined,
      token,
    });
    setIsSubmitting(false);

    if (response.success) {
      onSubmitted();
    } else {
      setSubmitError(response.errors?.[0] ?? t("reviews.submit_error"));
    }
  };

  return {
    rating,
    setRating,
    comment,
    setComment,
    isSubmitting,
    submitError,
    canSubmit: rating > 0 && !isSubmitting,
    submit,
  };
}

export type ReviewFormState = ReturnType<typeof useReviewForm>;
