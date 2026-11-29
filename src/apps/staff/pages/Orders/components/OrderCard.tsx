import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { staffOrderPath } from "@/shared/orders/constants";
import {
  formatOrderDateTime,
  getEmployeeLabel,
} from "@/shared/orders/orderItems";
import type { Order } from "@/types/order";

type OrderCardProps = {
  order: Order;
};

export function OrderCard({ order }: OrderCardProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;

  const meta = [
    t("orders.order_number", { id: order.id }),
    `${t("orders.opened_at")}: ${formatOrderDateTime(order.createdAt, language)}`,
    t("orders.employee_label", { name: getEmployeeLabel(order) }),
  ];

  return (
    <Link to={staffOrderPath(order.id)} className="order-card">
      <div className="order-card__head">
        <span className="order-card__table">
          {t("orders.table_label", { id: order.diningTableId })}
        </span>
        <span className="order-badge order-badge--confirmed">
          {t("orders.status.OPENED")}
        </span>
      </div>
      {meta.map((line) => (
        <p key={line} className="order-card__meta">
          {line}
        </p>
      ))}
    </Link>
  );
}
