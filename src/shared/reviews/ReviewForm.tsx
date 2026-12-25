import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { reviewsApi } from "@/api/reviews";
import { FeedbackBanner } from "@/ui/FeedbackBanner";
import { StarRating } from "./StarRating";

type ReviewFormProps = {
  paymentId: number;
  token?: string;
  onSubmitted: () => void;
};

export function ReviewForm({ paymentId, token, onSubmitted }: ReviewFormProps) {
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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center">
        <StarRating value={rating} onChange={setRating} disabled={isSubmitting} />
      </div>
      <div className="form-field">
        <label htmlFor="review-comment" className="form-label">
          {t("reviews.comment_label")}
        </label>
        <textarea
          id="review-comment"
          className="form-input menu-studio__textarea"
          rows={3}
          maxLength={2000}
          value={comment}
          disabled={isSubmitting}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>
      {submitError && <FeedbackBanner tone="error">{submitError}</FeedbackBanner>}
      <button
        type="button"
        className="btn-accent btn-block"
        disabled={isSubmitting || rating === 0}
        onClick={() => void submit()}
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {t("reviews.submit")}
      </button>
    </div>
  );
}
