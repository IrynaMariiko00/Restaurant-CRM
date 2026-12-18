import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

type TextOperationDialogProps = {
  title: string;
  lead?: string;
  label: string;
  multiline?: boolean;
  children?: ReactNode;
  tone?: "default" | "danger";
  confirmLabel: string;
  isLoading: boolean;
  extraValid?: boolean;
  onSubmit: (text: string) => void;
  onClose: () => void;
};

export function TextOperationDialog({
  title,
  lead,
  label,
  multiline = true,
  children,
  tone = "default",
  confirmLabel,
  isLoading,
  extraValid = true,
  onSubmit,
  onClose,
}: TextOperationDialogProps) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [showError, setShowError] = useState(false);

  const submit = () => {
    if (!text.trim() || !extraValid) {
      setShowError(true);
      return;
    }
    onSubmit(text.trim());
  };

  return (
    <ConfirmDialog
      open
      stackedActions
      tone={tone}
      title={title}
      description={
        <div className="flex flex-col gap-3 text-left">
          {lead && <p>{lead}</p>}
          {children}
          <div className="form-field">
            <label className="form-label" htmlFor="payment-operation-text">
              {label}
            </label>
            {multiline ? (
              <textarea
                id="payment-operation-text"
                className="form-input menu-studio__textarea"
                rows={3}
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            ) : (
              <input
                id="payment-operation-text"
                className="form-input"
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            )}
          </div>
          {showError && (
            <p className="confirm-dialog__error">{t("payments.fill_required")}</p>
          )}
        </div>
      }
      confirmLabel={confirmLabel}
      cancelLabel={t("common.cancel")}
      isLoading={isLoading}
      onConfirm={submit}
      onCancel={onClose}
    />
  );
}
