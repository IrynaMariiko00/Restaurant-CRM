import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useFeedback } from "@/context/useFeedback";
import {
  forgetPayment,
  getRememberedPayment,
} from "@/shared/reviews/lastPayment";
import { ReviewFields } from "@/shared/reviews/ReviewFields";
import { useReviewEligibility } from "@/shared/reviews/useReviewEligibility";
import { useReviewForm } from "@/shared/reviews/useReviewForm";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

export function GuestReviewPrompt() {
  const [paymentId, setPaymentId] = useState(getRememberedPayment);
  const [isDismissed, setIsDismissed] = useState(false);
  const { eligible } = useReviewEligibility(paymentId);

  if (paymentId == null || !eligible || isDismissed) return null;

  return (
    <ReviewDialog
      paymentId={paymentId}
      onSubmitted={() => {
        forgetPayment();
        setPaymentId(null);
      }}
      onClose={() => setIsDismissed(true)}
    />
  );
}

type ReviewDialogProps = {
  paymentId: number;
  onSubmitted: () => void;
  onClose: () => void;
};

function ReviewDialog({ paymentId, onSubmitted, onClose }: ReviewDialogProps) {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const form = useReviewForm({
    paymentId,
    onSubmitted: () => {
      onSubmitted();
      feedback.success(t("reviews.thanks"));
    },
  });

  return (
    <ConfirmDialog
      open
      stackedActions
      align="center"
      title={t("reviews.prompt_title")}
      description={
        <div className="flex flex-col gap-4">
          <p className="muted-text">{t("reviews.prompt_lead")}</p>
          <ReviewFields form={form} />
        </div>
      }
      confirmLabel={t("reviews.submit")}
      cancelLabel={t("reviews.later")}
      isLoading={form.isSubmitting}
      confirmDisabled={!form.canSubmit}
      onConfirm={() => void form.submit()}
      onCancel={onClose}
    />
  );
}
