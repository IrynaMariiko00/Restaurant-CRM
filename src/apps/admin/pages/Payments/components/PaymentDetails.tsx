import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatOrderDateTime } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import { PaymentStatusBadge } from "@/shared/payments/PaymentStatusBadge";
import { canSyncPayment } from "@/shared/payments/useSyncPayment";
import type { Payment } from "@/types/payment";
import { PaymentOperations } from "./PaymentOperations";

type PaymentDetailsProps = {
  payment: Payment;
  isSyncing: boolean;
  onSync: () => void;
  onPaymentChange: (payment: Payment) => void;
  onClose: () => void;
};

export function PaymentDetails({
  payment,
  isSyncing,
  onSync,
  onPaymentChange,
  onClose,
}: PaymentDetailsProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const formatMoney = useOrderMoney();

  const rows: [string, string | number | null][] = [
    ["col_order", `#${payment.orderId}`],
    ["col_method", t(`orders.payment_method.${payment.method}`)],
    ["provider", payment.providerType],
    ["amount_order", formatMoney(payment.orderAmount, payment.currency)],
    ["amount_tip", formatMoney(payment.tipAmount, payment.currency)],
    ["col_created", formatOrderDateTime(payment.createdAt, language)],
    ["completed", formatOrderDateTime(payment.completedAt, language)],
    ["invoice", payment.invoiceId],
    [
      "refund",
      payment.refundStatus
        ? t(`orders.refund.${payment.refundStatus}`)
        : null,
    ],
    ["issue", payment.reconciliationIssue],
    ["last_sync_error", payment.lastSyncError],
    ["resolution", payment.resolutionNote],
  ];

  return (
    <aside className="order-side">
      <div className="order-side__head">
        <h2 className="order-side__title">
          {t("payments.details_title", { id: payment.paymentId })}
        </h2>
        <button
          type="button"
          className="btn-icon"
          aria-label={t("orders.side_close")}
          onClick={onClose}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div>
        <PaymentStatusBadge status={payment.status} />
      </div>

      <ul className="order-side__fields">
        {rows
          .filter(([, value]) => value)
          .map(([key, value]) => (
            <li key={key}>
              <span>{t(`payments.${key}`)}</span>
              <strong>{value}</strong>
            </li>
          ))}
      </ul>

      <PaymentOperations
        key={payment.paymentId}
        payment={payment}
        onPaymentChange={onPaymentChange}
      />

      {canSyncPayment(payment) && (
        <div className="order-side__actions">
          <button
            type="button"
            className="btn-ghost btn-sm btn-block"
            disabled={isSyncing}
            onClick={onSync}
          >
            {t("payments.sync")}
          </button>
        </div>
      )}
    </aside>
  );
}
