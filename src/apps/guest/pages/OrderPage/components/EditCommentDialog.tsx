import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { OrderItem } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

type EditCommentDialogProps = {
  item: OrderItem;
  isLoading: boolean;
  onSave: (comment: string) => void;
  onClose: () => void;
};

export function EditCommentDialog({
  item,
  isLoading,
  onSave,
  onClose,
}: EditCommentDialogProps) {
  const { t } = useTranslation();
  const [comment, setComment] = useState(item.clientComment ?? "");

  return (
    <ConfirmDialog
      open
      title={t("orders.guest_edit_comment_title")}
      description={
        <div className="form-field">
          <label htmlFor="guest-edit-comment" className="form-label">
            {t("orders.guest_comment_label")}
          </label>
          <textarea
            id="guest-edit-comment"
            className="form-input menu-studio__textarea"
            rows={3}
            value={comment}
            placeholder={t("orders.guest_comment_placeholder")}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
      }
      confirmLabel={t("orders.guest_edit_comment_confirm")}
      cancelLabel={t("common.cancel")}
      isLoading={isLoading}
      onConfirm={() => onSave(comment.trim())}
      onCancel={onClose}
    />
  );
}
