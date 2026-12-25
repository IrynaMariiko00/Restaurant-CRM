import { useState } from "react";
import { useTranslation } from "react-i18next";
import { reviewsApi } from "@/api/reviews";
import { useFeedback } from "@/context/useFeedback";

export function useReviewInvitation() {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [busyId, setBusyId] = useState<number | null>(null);

  const copyLink = async (paymentId: number) => {
    setBusyId(paymentId);
    try {
      const response = await reviewsApi.getInvitation(paymentId);
      if (!response.success || !response.data) {
        feedback.error(response.errors?.[0] ?? t("reviews.invite_error"));
        return;
      }
      await navigator.clipboard.writeText(response.data.url);
      feedback.success(t("reviews.invite_copied"));
    } catch {
      feedback.error(t("reviews.invite_error"));
    } finally {
      setBusyId(null);
    }
  };

  return { busyId, copyLink };
}
