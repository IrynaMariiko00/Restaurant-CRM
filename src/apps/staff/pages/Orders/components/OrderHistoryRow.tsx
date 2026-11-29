import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { staffOrderPath } from "@/shared/orders/constants";
import {
  formatOrderDateTime,
  getEmployeeLabel,
} from "@/shared/orders/orderItems";
import type { Order } from "@/types/order";

type OrderHistoryRowProps = {
  order: Order;
};

export function OrderHistoryRow({ order }: OrderHistoryRowProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const navigate = useNavigate();
  const isOpened = order.orderStatus === "OPENED";

  return (
    <tr
      className={isOpened ? "orders-table__row--link" : undefined}
      onClick={isOpened ? () => navigate(staffOrderPath(order.id)) : undefined}
    >
      <td>
        {isOpened ? (
          <Link to={staffOrderPath(order.id)} className="btn-link">
            #{order.id}
          </Link>
        ) : (
          `#${order.id}`
        )}
      </td>
      <td>{order.diningTableId}</td>
      <td>
        <span
          className={`order-badge order-badge--${isOpened ? "confirmed" : "served"}`}
        >
          {t(`orders.status.${order.orderStatus}`)}
        </span>
      </td>
      <td>{formatOrderDateTime(order.createdAt, language)}</td>
      <td>{formatOrderDateTime(order.closedAt, language)}</td>
      <td>{getEmployeeLabel(order)}</td>
    </tr>
  );
}
