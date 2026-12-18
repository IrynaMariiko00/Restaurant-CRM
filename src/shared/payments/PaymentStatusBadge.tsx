import { useTranslation } from "react-i18next";
import type { PaymentStatus } from "@/types/payment";

const BADGE_BY_STATUS: Record<PaymentStatus, string> = {
  SUCCEEDED: "paid",
  PENDING: "pending",
  FAILED: "canceled",
  EXPIRED: "canceled",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { t } = useTranslation();

  return (
    <span className={`order-badge order-badge--${BADGE_BY_STATUS[status]}`}>
      {t(`orders.payment_status.${status}`)}
    </span>
  );
}
