import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { CloseOrderManuallyRequest } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

type CloseManuallyDialogProps = {
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (data: CloseOrderManuallyRequest) => Promise<string | null>;
};

const OPTIONS = [
  { value: "PAID_CASH", labelKey: "orders.close_manual_paid_cash" },
  { value: "CANCELED", labelKey: "orders.close_manual_canceled" },
] as const;

export function CloseManuallyDialog({
  isLoading,
  onClose,
  onSubmit,
}: CloseManuallyDialogProps) {
  const { t } = useTranslation();
  const [markUnpaidAs, setMarkUnpaidAs] =
    useState<CloseOrderManuallyRequest["markUnpaidAs"]>("PAID_CASH");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setError(
      await onSubmit({
        markUnpaidAs,
        ...(comment.trim() ? { employeeComment: comment.trim() } : {}),
      }),
    );
  };

  return (
    <ConfirmDialog
      open
      size="wide"
      title={t("orders.close_manual_title")}
      description={
        <div className="order-form">
          <p>{t("orders.close_manual_lead")}</p>

          {OPTIONS.map((option) => (
            <label
              key={option.value}
              className="check-card"
            >
              <input
                type="radio"
                name="markUnpaidAs"
                checked={markUnpaidAs === option.value}
                disabled={isLoading}
                onChange={() => setMarkUnpaidAs(option.value)}
                className="h-4 w-4 accent-[var(--color-violet-blue)]"
              />
              <span className="text-sm text-[var(--primary-text)]">
                {t(option.labelKey)}
              </span>
            </label>
          ))}

          <div className="form-field">
            <label htmlFor="order-close-comment" className="form-label">
              {t("orders.close_manual_comment")}
            </label>
            <textarea
              id="order-close-comment"
              className="form-input menu-studio__textarea"
              rows={2}
              value={comment}
              disabled={isLoading}
              onChange={(event) => setComment(event.target.value)}
            />
          </div>

          {error && <p className="confirm-dialog__error">{error}</p>}
        </div>
      }
      confirmLabel={t("orders.close_manual_confirm")}
      cancelLabel={t("common.cancel")}
      tone="danger"
      isLoading={isLoading}
      onConfirm={() => void submit()}
      onCancel={onClose}
    />
  );
}
