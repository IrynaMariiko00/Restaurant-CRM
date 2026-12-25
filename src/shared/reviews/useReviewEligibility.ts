import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { reviewsApi } from "@/api/reviews";
import { useResource } from "@/hooks/useResource";

export function useReviewEligibility(paymentId: number | null, token?: string) {
  const { t } = useTranslation();
  const fetcher = useCallback(
    () => reviewsApi.checkEligibility(paymentId ?? 0, token),
    [paymentId, token],
  );
  const { data, isLoading } = useResource({
    fetcher,
    errorMessage: t("reviews.page_unavailable"),
    enabled: paymentId != null,
  });

  return { eligible: paymentId != null && data === true, isLoading };
}
