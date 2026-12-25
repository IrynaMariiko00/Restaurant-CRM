import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { ReviewForm } from "@/shared/reviews/ReviewForm";
import { parsePaymentId } from "@/shared/reviews/lastPayment";
import { useReviewEligibility } from "@/shared/reviews/useReviewEligibility";
import { PageLoader } from "@/ui/PageLoader";

export const ReviewPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const paymentId = parsePaymentId(searchParams.get("paymentId"));
  const token = searchParams.get("token") ?? undefined;
  const { eligible, isLoading } = useReviewEligibility(paymentId, token);
  const [isSent, setIsSent] = useState(false);

  return (
    <main className="guest-order">
      <header className="guest-order__header">
        <span />
        <h1 className="guest-order__title">{t("reviews.prompt_title")}</h1>
        <span />
      </header>
      {isSent ? (
        <p className="text-center">{t("reviews.thanks")}</p>
      ) : paymentId == null ? (
        <p className="text-center error-text">{t("reviews.page_invalid")}</p>
      ) : isLoading ? (
        <PageLoader />
      ) : !eligible ? (
        <p className="text-center error-text">{t("reviews.page_unavailable")}</p>
      ) : (
        <ReviewForm
          paymentId={paymentId}
          token={token}
          onSubmitted={() => setIsSent(true)}
        />
      )}
    </main>
  );
};
