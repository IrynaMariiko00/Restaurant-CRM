import { Undo2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import type { Payment, PaymentResolutionAction } from "@/types/payment";
import { FormSelect } from "@/ui/FormSelect";
import { usePaymentOperations } from "../hooks/usePaymentOperations";
import { TextOperationDialog } from "./TextOperationDialog";

type PaymentOperationsProps = {
  payment: Payment;
  onPaymentChange: (payment: Payment) => void;
};

type DialogKind = "refund" | "resolve" | "invoice";

export function PaymentOperations({
  payment,
  onPaymentChange,
}: PaymentOperationsProps) {
  const { t } = useTranslation();
  const formatMoney = useOrderMoney();
  const ops = usePaymentOperations(payment, onPaymentChange);
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [cashConfirmed, setCashConfirmed] = useState(false);
  const [resolution, setResolution] =
    useState<PaymentResolutionAction>("CONFIRM_NOT_CHARGED");

  const close = () => {
    if (ops.isBusy) return;
    setDialog(null);
    setCashConfirmed(false);
  };

  const finish = async (promise: Promise<boolean>) => {
    if (await promise) setDialog(null);
  };

  const hasActions =
    ops.canRefund ||
    ops.canSyncRefund ||
    ops.canRetryRefund ||
    ops.canLinkInvoice ||
    ops.canResolve;

  return (
    <>
      {payment.refundStatus && (
        <section className="mt-3">
          <h3 className="order-guest__title">{t("payments.refund_title")}</h3>
          {ops.isRefundLoading ? null : ops.refundError ? (
            <p className="error-text">{ops.refundError}</p>
          ) : ops.refund ? (
            <ul className="order-side__fields">
              <li>
                <span>{t("payments.col_status")}</span>
                <strong>{t(`orders.refund.${ops.refund.status}`)}</strong>
              </li>
              <li>
                <span>{t("payments.col_amount")}</span>
                <strong>
                  {formatMoney(ops.refund.amount, ops.refund.currency)}
                </strong>
              </li>
              {ops.refund.reason && (
                <li>
                  <span>{t("payments.refund_reason")}</span>
                  <strong>{ops.refund.reason}</strong>
                </li>
              )}
              {ops.refund.error && (
                <li>
                  <span>{t("payments.refund_error")}</span>
                  <strong>{ops.refund.error}</strong>
                </li>
              )}
            </ul>
          ) : null}
        </section>
      )}

      {hasActions && (
        <div className="order-side__actions">
          {ops.canRefund && (
            <button
              type="button"
              className="btn-ghost btn-ghost--danger btn-sm btn-block inline-flex items-center justify-center gap-1.5"
              disabled={ops.isBusy}
              onClick={() => setDialog("refund")}
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden />
              {t("payments.refund_action")}
            </button>
          )}
          {ops.canSyncRefund && (
            <button
              type="button"
              className="btn-ghost btn-sm btn-block inline-flex items-center justify-center gap-1.5"
              disabled={ops.isBusy}
              onClick={() => void ops.syncRefund()}
            >
              {t("payments.refund_sync")}
            </button>
          )}
          {ops.canRetryRefund && (
            <button
              type="button"
              className="btn-ghost btn-sm btn-block inline-flex items-center justify-center gap-1.5"
              disabled={ops.isBusy}
              onClick={() => void ops.retryRefund()}
            >
              {t("payments.refund_retry")}
            </button>
          )}
          {ops.canLinkInvoice && (
            <button
              type="button"
              className="btn-ghost btn-sm btn-block inline-flex items-center justify-center gap-1.5"
              disabled={ops.isBusy}
              onClick={() => setDialog("invoice")}
            >
              {t("payments.link_invoice")}
            </button>
          )}
          {ops.canResolve && (
            <button
              type="button"
              className="btn-ghost btn-sm btn-block inline-flex items-center justify-center gap-1.5"
              disabled={ops.isBusy}
              onClick={() => setDialog("resolve")}
            >
              {t("payments.resolve")}
            </button>
          )}
        </div>
      )}

      {dialog === "refund" && (
        <TextOperationDialog
          tone="danger"
          title={t("payments.refund_title")}
          lead={t("payments.refund_lead")}
          label={t("payments.refund_reason")}
          confirmLabel={t("payments.refund_action")}
          isLoading={ops.isBusy}
          extraValid={payment.method !== "CASH" || cashConfirmed}
          onSubmit={(reason) =>
            void finish(
              ops.createRefund({
                reason,
                ...(payment.method === "CASH"
                  ? { confirmCashReturned: true }
                  : {}),
              }),
            )
          }
          onClose={close}
        >
          {payment.method === "CASH" && (
            <label className="check-card">
              <input
                type="checkbox"
                checked={cashConfirmed}
                onChange={(event) => setCashConfirmed(event.target.checked)}
                className="h-4 w-4 accent-[var(--color-violet-blue)]"
              />
              <span className="text-sm text-[var(--primary-text)]">
                {t("payments.refund_cash_returned")}
              </span>
            </label>
          )}
        </TextOperationDialog>
      )}

      {dialog === "invoice" && (
        <TextOperationDialog
          title={t("payments.link_invoice")}
          lead={t("payments.invoice_lead")}
          label={t("payments.invoice")}
          multiline={false}
          confirmLabel={t("payments.link_invoice_confirm")}
          isLoading={ops.isBusy}
          onSubmit={(invoiceId) => void finish(ops.linkInvoice(invoiceId))}
          onClose={close}
        />
      )}

      {dialog === "resolve" && (
        <TextOperationDialog
          title={t("payments.resolve")}
          lead={payment.reconciliationIssue ?? undefined}
          label={t("payments.evidence")}
          confirmLabel={t("payments.resolve_confirm")}
          isLoading={ops.isBusy}
          onSubmit={(evidence) => void finish(ops.resolve(resolution, evidence))}
          onClose={close}
        >
          <FormSelect
            value={resolution}
            placeholder={t("payments.resolve")}
            options={[
              {
                value: "CONFIRM_NOT_CHARGED",
                label: t("payments.resolve_not_charged"),
              },
              {
                value: "ACKNOWLEDGE",
                label: t("payments.resolve_acknowledge"),
              },
            ]}
            onChange={(value) =>
              value && setResolution(value as PaymentResolutionAction)
            }
          />
        </TextOperationDialog>
      )}
    </>
  );
}
