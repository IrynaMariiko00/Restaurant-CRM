import { useTranslation } from "react-i18next";
import { FeedbackBanner } from "@/ui/FeedbackBanner";
import { StarRating } from "./StarRating";
import type { ReviewFormState } from "./useReviewForm";

type ReviewFieldsProps = {
  form: ReviewFormState;
};

export function ReviewFields({ form }: ReviewFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center">
        <StarRating
          value={form.rating}
          onChange={form.setRating}
          disabled={form.isSubmitting}
        />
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
          value={form.comment}
          disabled={form.isSubmitting}
          onChange={(event) => form.setComment(event.target.value)}
        />
      </div>
      {form.submitError && (
        <FeedbackBanner tone="error">{form.submitError}</FeedbackBanner>
      )}
    </div>
  );
}
