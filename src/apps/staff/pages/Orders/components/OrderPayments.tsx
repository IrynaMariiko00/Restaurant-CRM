import { Link2, RefreshCw } from "lucide-react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { ordersApi } from "@/api/orders";
import { useResource } from "@/hooks/useResource";
import { STAFF_REFRESH_MS } from "@/shared/orders/constants";
import { formatOrderDateTime } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import { PaymentStatusBadge } from "@/shared/payments/PaymentStatusBadge";
import { canSyncPayment, useSyncPayment } from "@/shared/payments/useSyncPayment";
import { useReviewInvitation } from "@/shared/reviews/useReviewInvitation";
import type { Payment } from "@/types/payment";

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
  const { data, setData, isLoading, error } = useResource({
    fetcher,
    errorMessage: t("orders.payments_load_error"),
    refreshMs: STAFF_REFRESH_MS,
  });

  const payments: Payment[] = data?.items ?? [];
  const { busyId: inviteBusyId, copyLink } = useReviewInvitation();

  const { syncingId, sync } = useSyncPayment((synced) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((item) =>
              item.paymentId === synced.paymentId ? synced : item,
            ),
          }
        : prev,
    );
  });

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
              <div className="order-line__head">
                <div className="order-line__title">
                  <p className="order-item__name">
                    {t(`orders.payment_method.${payment.method}`)}
                  </p>
                  <PaymentStatusBadge status={payment.status} />
                </div>
                <p className="order-line__price whitespace-nowrap text-base font-bold">
                  {formatMoney(
                    payment.orderAmount + payment.tipAmount,
                    payment.currency,
                  )}
                </p>
              </div>
              <div className="order-line__foot">
                <span className="order-line__qty">
                  {formatOrderDateTime(payment.createdAt, language)}
                  {payment.tipAmount > 0 &&
                    ` · ${t("orders.payment_tip", {
                      amount: formatMoney(payment.tipAmount, payment.currency),
                    })}`}
                </span>
                {canSyncPayment(payment) && (
                  <button
                    type="button"
                    className="btn-ghost btn-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                    disabled={syncingId === payment.paymentId}
                    onClick={() => void sync(payment.paymentId)}
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5${
                        syncingId === payment.paymentId ? " animate-spin" : ""
                      }`}
                      aria-hidden
                    />
                    {t("payments.sync")}
                  </button>
                )}
              </div>
              {payment.method === "CASH" && payment.status === "SUCCEEDED" && (
                <button
                  type="button"
                  className="order-item__link inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-medium text-[var(--secondary-text)] disabled:opacity-60"
                  disabled={inviteBusyId === payment.paymentId}
                  onClick={() => void copyLink(payment.paymentId)}
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden />
                  {t("reviews.invite_copy")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
