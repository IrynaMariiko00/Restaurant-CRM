import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { OrderItemStatusBadge } from "@/shared/orders/OrderItemStatusBadge";
import { getFulfillmentStatus, getItemTotal } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import type { OrderItem } from "@/types/order";

type OrderItemRowProps = {
  item: OrderItem;
  selected: boolean;
  isBusy: boolean;
  onSelect: () => void;
};

export function OrderItemRow({
  item,
  selected,
  isBusy,
  onSelect,
}: OrderItemRowProps) {
  const { t } = useTranslation();
  const formatMoney = useOrderMoney();

  const classes = [
    "order-line",
    getFulfillmentStatus(item) === "CANCELED" && "order-line--canceled",
    selected && "order-line--selected",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className={classes}>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        className="order-line__head order-line__head--selectable"
        onClick={onSelect}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect();
          }
        }}
      >
        <div className="order-line__main">
          <div className="order-line__title">
            <p className="order-item__name">{item.itemNameSnapshot}</p>
            <OrderItemStatusBadge item={item} />
            {isBusy && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            )}
          </div>
          {item.clientComment && (
            <p className="order-item__note">
              {t("orders.guest_comment")}: {item.clientComment}
            </p>
          )}
          {item.employeeComment && (
            <p className="order-item__note">
              {t("orders.staff_comment")}: {item.employeeComment}
            </p>
          )}
          <div className="order-line__summary">
            <p className="order-line__price">
              {formatMoney(getItemTotal(item), item.currency)}
            </p>
            <span className="order-line__qty">×{item.quantity}</span>
          </div>
        </div>
      </div>
    </li>
  );
}
