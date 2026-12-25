import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useFeedback } from "@/context/useFeedback";
import { ReviewForm } from "@/shared/reviews/ReviewForm";
import {
  forgetPayment,
  getRememberedPayment,
} from "@/shared/reviews/lastPayment";
import { useReviewEligibility } from "@/shared/reviews/useReviewEligibility";

export function GuestReviewPrompt() {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [paymentId, setPaymentId] = useState(getRememberedPayment);
  const { eligible } = useReviewEligibility(paymentId);

  if (paymentId == null || !eligible) return null;

  return (
    <section className="order-guest order-guest--card">
      <h2 className="order-guest__title">{t("reviews.prompt_title")}</h2>
      <div className="flex flex-col gap-3 p-4">
        <p className="muted-text text-center">{t("reviews.prompt_lead")}</p>
        <ReviewForm
          paymentId={paymentId}
          onSubmitted={() => {
            forgetPayment();
            setPaymentId(null);
            feedback.success(t("reviews.thanks"));
          }}
        />
      </div>
    </section>
  );
}
