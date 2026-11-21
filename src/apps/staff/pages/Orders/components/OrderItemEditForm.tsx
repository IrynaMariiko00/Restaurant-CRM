import { useState } from "react";
import { useTranslation } from "react-i18next";
import { QuantityStepper } from "@/shared/orders/QuantityStepper";
import { isItemEditable } from "@/shared/orders/orderItems";
import type { OrderItem, UpdateOrderItemEmployeeRequest } from "@/types/order";

type OrderItemEditFormProps = {
  item: OrderItem;
  isUpdating: boolean;
  onSave: (changes: UpdateOrderItemEmployeeRequest) => void;
};

export function OrderItemEditForm({
  item,
  isUpdating,
  onSave,
}: OrderItemEditFormProps) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(item.quantity);
  const [comment, setComment] = useState(item.employeeComment ?? "");

  const canEditQuantity = isItemEditable(item);
  const quantityChanged = canEditQuantity && quantity !== item.quantity;
  const commentChanged = comment.trim() !== (item.employeeComment ?? "");

  const save = () =>
    onSave({
      ...(quantityChanged ? { quantity } : {}),
      ...(commentChanged ? { employeeComment: comment.trim() } : {}),
    });

  return (
    <div className="order-form">
      {canEditQuantity && (
        <div className="form-field">
          <span className="form-label">{t("orders.add_item_quantity")}</span>
          <QuantityStepper
            value={quantity}
            disabled={isUpdating}
            onChange={setQuantity}
          />
        </div>
      )}

      <div className="form-field">
        <label htmlFor="order-side-comment" className="form-label">
          {t("orders.staff_comment")}
        </label>
        <textarea
          id="order-side-comment"
          className="form-input menu-studio__textarea"
          rows={2}
          value={comment}
          disabled={isUpdating}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>

      <button
        type="button"
        className="btn-accent btn-sm"
        disabled={isUpdating || (!quantityChanged && !commentChanged)}
        onClick={save}
      >
        {t("orders.side_save")}
      </button>
    </div>
  );
}
