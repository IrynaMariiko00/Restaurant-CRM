import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countOrderItems, sumOrderItems } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import type { OrderItem } from "@/types/order";

type OrderSummaryProps = {
  items: OrderItem[];
  onCloseManually: () => void;
  onClose: () => void;
};

export function OrderSummary({
  items,
  onCloseManually,
  onClose,
}: OrderSummaryProps) {
  const { t } = useTranslation();
  const formatMoney = useOrderMoney();
  const currency = items.find((item) => item.currency)?.currency;

  return (
    <div className="order-summary">
      <div>
        <p className="order-summary__label">{t("orders.total")}</p>
        <p className="order-summary__total">
          {formatMoney(sumOrderItems(items), currency)}
        </p>
        <p className="order-summary__meta">
          {t("orders.items_count", { count: countOrderItems(items) })}
        </p>
      </div>
      <div className="order-summary__actions">
        <button type="button" className="btn-ghost" onClick={onCloseManually}>
          <Lock className="h-4 w-4" aria-hidden />
          {t("orders.close_manual")}
        </button>
        <button type="button" className="btn-accent" onClick={onClose}>
          {t("orders.close")}
        </button>
      </div>
    </div>
  );
}
