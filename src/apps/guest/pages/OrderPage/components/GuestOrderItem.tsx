import { Hash, MessageSquare, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { OrderItemActionsMenu } from "@/shared/orders/OrderItemActionsMenu";
import { OrderItemStatusBadge } from "@/shared/orders/OrderItemStatusBadge";
import { getItemTotal } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import type { OrderItem } from "@/types/order";

export type GuestItemAction = "quantity" | "comment" | "remove";

type GuestOrderItemProps = {
  item: OrderItem;
  dishTo: string;
  canEdit: boolean;
  onAction: (action: GuestItemAction) => void;
};

export function GuestOrderItem({
  item,
  dishTo,
  canEdit,
  onAction,
}: GuestOrderItemProps) {
  const { t } = useTranslation();
  const formatMoney = useOrderMoney();

  const actions = [
    {
      key: "quantity",
      label: t("orders.guest_edit_quantity"),
      icon: Hash,
      onSelect: () => onAction("quantity"),
    },
    {
      key: "comment",
      label: t(
        item.clientComment
          ? "orders.guest_edit_comment"
          : "orders.guest_add_comment",
      ),
      icon: MessageSquare,
      onSelect: () => onAction("comment"),
    },
    {
      key: "remove",
      label: t("orders.guest_cancel_item"),
      icon: Trash2,
      danger: true,
      onSelect: () => onAction("remove"),
    },
  ];

  return (
    <li className="order-line order-line--flush">
      <div className="order-line__head">
        <div className="order-line__main">
          <div className="order-line__title">
            <Link to={dishTo} className="order-item__name order-item__link">
              {item.itemNameSnapshot}
            </Link>
            <OrderItemStatusBadge item={item} />
          </div>
          {item.clientComment && (
            <p className="order-item__note">{item.clientComment}</p>
          )}
        </div>
        {canEdit && <OrderItemActionsMenu actions={actions} />}
      </div>

      <div className="order-line__foot">
        <p className="order-line__price">
          {formatMoney(getItemTotal(item), item.currency)}
        </p>
        <span className="order-line__qty">×{item.quantity}</span>
      </div>
    </li>
  );
}
