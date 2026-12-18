import { useTranslation } from "react-i18next";
import { formatOrderDateTime } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import { PaymentStatusBadge } from "@/shared/payments/PaymentStatusBadge";
import type { Payment } from "@/types/payment";

const COLUMNS = [
  "col_payment",
  "col_order",
  "col_method",
  "col_status",
  "col_amount",
  "col_created",
];

type PaymentsTableProps = {
  payments: Payment[];
  onSelect: (id: number) => void;
};

export function PaymentsTable({ payments, onSelect }: PaymentsTableProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const formatMoney = useOrderMoney();

  return (
    <div className="orders-table-wrap">
      <table className="orders-table orders-table--auto">
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column}>{t(`payments.${column}`)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr
              key={payment.paymentId}
              className="orders-table__row--link"
              onClick={() => onSelect(payment.paymentId)}
            >
              <td>
                <button type="button" className="btn-link">
                  #{payment.paymentId}
                </button>
              </td>
              <td>#{payment.orderId}</td>
              <td>{t(`orders.payment_method.${payment.method}`)}</td>
              <td>
                <PaymentStatusBadge status={payment.status} />
              </td>
              <td>
                {formatMoney(
                  payment.orderAmount + payment.tipAmount,
                  payment.currency,
                )}
              </td>
              <td>{formatOrderDateTime(payment.createdAt, language)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
