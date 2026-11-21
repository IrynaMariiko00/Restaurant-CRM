import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { ordersApi } from "@/api/orders";
import { useResource } from "@/hooks/useResource";
import { STAFF_REFRESH_MS } from "@/shared/orders/constants";
import { formatOrderDateTime } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import type { Payment, PaymentStatus } from "@/types/payment";

const BADGE_BY_STATUS: Record<PaymentStatus, string> = {
  SUCCEEDED: "paid",
  PENDING: "pending",
  FAILED: "canceled",
  EXPIRED: "canceled",
};

type OrderPaymentsProps = {
  orderId: number;
};

export function OrderPayments({ orderId }: OrderPaymentsProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const formatMoney = useOrderMoney();
  const fetcher = useCallback(
    () =>
      ordersApi.getOrderPayments(orderId, {
        page: 0,
        size: 20,
        sort: "createdAt,desc",
      }),
    [orderId],
  );
  const { data, isLoading, error } = useResource({
    fetcher,
    errorMessage: t("orders.payments_load_error"),
    refreshMs: STAFF_REFRESH_MS,
  });

  const payments: Payment[] = data?.items ?? [];

  return (
    <section className="order-guest order-guest--card">
      <h2 className="order-guest__title">{t("orders.payments_title")}</h2>
      {isLoading ? null : error ? (
        <p className="error-text px-4 py-3">{error}</p>
      ) : payments.length === 0 ? (
        <p className="muted-text px-4 py-3">{t("orders.payments_empty")}</p>
      ) : (
        <ul className="order-items order-items--plain">
          {payments.map((payment) => (
            <li key={payment.paymentId} className="order-line">
              <div className="order-line__title">
                <p className="order-item__name">
                  {t(`orders.payment_method.${payment.method}`)}
                </p>
                <span
                  className={`order-badge order-badge--${BADGE_BY_STATUS[payment.status]}`}
                >
                  {t(`orders.payment_status.${payment.status}`)}
                </span>
              </div>
              <div className="order-line__summary">
                <p className="order-line__price">
                  {formatMoney(payment.orderAmount + payment.tipAmount, payment.currency)}
                </p>
                {payment.tipAmount > 0 && (
                  <span className="order-line__qty">
                    {t("orders.payment_tip", {
                      amount: formatMoney(payment.tipAmount, payment.currency),
                    })}
                  </span>
                )}
                <span className="order-line__qty">
                  {formatOrderDateTime(payment.createdAt, language)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
