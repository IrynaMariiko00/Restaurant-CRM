import { useState } from "react";
import { useTranslation } from "react-i18next";
import { QuantityStepper } from "@/shared/orders/QuantityStepper";
import type { OrderItem } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

type EditQuantityDialogProps = {
  item: OrderItem;
  isLoading: boolean;
  onSave: (quantity: number) => void;
  onClose: () => void;
};

export function EditQuantityDialog({
  item,
  isLoading,
  onSave,
  onClose,
}: EditQuantityDialogProps) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(item.quantity);

  return (
    <ConfirmDialog
      open
      align="center"
      title={t("orders.guest_edit_quantity_title")}
      description={
        <QuantityStepper
          variant="large"
          value={quantity}
          onChange={setQuantity}
        />
      }
      confirmLabel={t("orders.guest_edit_comment_confirm")}
      cancelLabel={t("common.cancel")}
      isLoading={isLoading}
      onConfirm={() => (quantity === item.quantity ? onClose() : onSave(quantity))}
      onCancel={onClose}
    />
  );
}
