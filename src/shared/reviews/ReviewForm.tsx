import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ReviewFields } from "./ReviewFields";
import { useReviewForm } from "./useReviewForm";

type ReviewFormProps = {
  paymentId: number;
  token?: string;
  onSubmitted: () => void;
};

export function ReviewForm({ paymentId, token, onSubmitted }: ReviewFormProps) {
  const { t } = useTranslation();
  const form = useReviewForm({ paymentId, token, onSubmitted });

  return (
    <div className="flex flex-col gap-4">
      <ReviewFields form={form} />
      <button
        type="button"
        className="btn-accent btn-block"
        disabled={!form.canSubmit}
        onClick={() => void form.submit()}
      >
        {form.isSubmitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        )}
        {t("reviews.submit")}
      </button>
    </div>
  );
}
