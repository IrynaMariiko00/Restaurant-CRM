import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

type CloseOrderDialogProps = {
  isLoading: boolean;
  onClose: () => void;
  onSubmit: () => Promise<string | null>;
};

export function CloseOrderDialog({
  isLoading,
  onClose,
  onSubmit,
}: CloseOrderDialogProps) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setError(await onSubmit());
  };

  return (
    <ConfirmDialog
      open
      size="wide"
      title={t("orders.close_confirm_title")}
      description={
        <>
          <p>{t("orders.close_confirm_lead")}</p>
          {error && <p className="confirm-dialog__error">{error}</p>}
        </>
      }
      confirmLabel={t("orders.close")}
      cancelLabel={t("common.cancel")}
      isLoading={isLoading}
      onConfirm={() => void submit()}
      onCancel={onClose}
    />
  );
}
