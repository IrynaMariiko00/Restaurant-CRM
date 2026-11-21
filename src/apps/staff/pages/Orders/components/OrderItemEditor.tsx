import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getEmployeeActions } from "@/shared/orders/orderItems";
import type {
  OrderItem,
  OrderItemEmployeeStatus,
  UpdateOrderItemEmployeeRequest,
} from "@/types/order";
import { OrderItemEditForm } from "./OrderItemEditForm";

type OrderItemEditorProps = {
  item: OrderItem;
  isUpdating: boolean;
  onStatus: (status: OrderItemEmployeeStatus) => void;
  onSave: (changes: UpdateOrderItemEmployeeRequest) => void;
  onClose: () => void;
};

export function OrderItemEditor({
  item,
  isUpdating,
  onStatus,
  onSave,
  onClose,
}: OrderItemEditorProps) {
  const { t } = useTranslation();
  const statuses = getEmployeeActions(item);

  return (
    <aside className="order-side">
      <div className="order-side__head">
        <h2 className="order-side__title">{item.itemNameSnapshot}</h2>
        <button
          type="button"
          className="btn-icon"
          aria-label={t("orders.side_close")}
          onClick={onClose}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <OrderItemEditForm
        key={item.id}
        item={item}
        isUpdating={isUpdating}
        onSave={onSave}
      />

      {statuses.length > 0 && (
        <div className="order-side__actions">
          {statuses.map((status) => (
            <button
              key={status}
              type="button"
              className={`btn-ghost btn-sm btn-block${
                status === "CANCELED" ? " btn-ghost--danger" : ""
              }`}
              disabled={isUpdating}
              onClick={() => onStatus(status)}
            >
              {t(`orders.action.${status}`)}
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
