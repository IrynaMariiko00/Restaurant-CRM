import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { paymentsApi } from "@/api/payments";
import { useFeedback } from "@/context/useFeedback";
import { useResource } from "@/hooks/useResource";
import type { BaseResponse } from "@/types/auth";
import type {
  Payment,
  PaymentResolutionAction,
  Refund,
  RefundRequest,
} from "@/types/payment";

const REFRESHABLE_REFUND = ["REQUESTED", "PENDING", "UNKNOWN"];

export function usePaymentOperations(
  payment: Payment,
  onPaymentChange: (payment: Payment) => void,
) {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [isBusy, setIsBusy] = useState(false);

  const fetcher = useCallback(
    () => paymentsApi.getRefund(payment.paymentId),
    [payment.paymentId],
  );
  const {
    data: refund,
    setData: setRefund,
    isLoading: isRefundLoading,
    error: refundError,
  } = useResource({
    fetcher,
    errorMessage: t("payments.refund_load_error"),
    enabled: payment.refundStatus != null,
  });

  const run = async <T>(
    call: () => Promise<BaseResponse<T>>,
    onSuccess: (data: T) => void,
    successKey: string,
  ) => {
    setIsBusy(true);
    try {
      const response = await call();
      if (!response.success || !response.data) {
        feedback.error(response.errors?.[0] ?? t("payments.operation_error"));
        return false;
      }
      onSuccess(response.data);
      feedback.success(t(successKey));
      return true;
    } finally {
      setIsBusy(false);
    }
  };

  const applyRefund = (next: Refund) => {
    setRefund(next);
    onPaymentChange({ ...payment, refundStatus: next.status });
  };

  const id = payment.paymentId;

  return {
    refund,
    isRefundLoading,
    refundError,
    isBusy,
    canRefund:
      payment.status === "SUCCEEDED" &&
      !payment.reconstructed &&
      payment.currency != null &&
      payment.refundStatus == null,
    canSyncRefund: refund != null && REFRESHABLE_REFUND.includes(refund.status),
    canRetryRefund: refund?.status === "FAILED",
    canLinkInvoice: payment.method === "ONLINE" && !payment.invoiceId,
    canResolve: payment.reconciliationIssue != null,
    createRefund: (data: RefundRequest) =>
      run(
        () => paymentsApi.createRefund(id, data),
        applyRefund,
        "payments.refund_created",
      ),
    syncRefund: () =>
      run(
        () => paymentsApi.syncRefund(id),
        applyRefund,
        "payments.refund_synced",
      ),
    retryRefund: () =>
      run(
        () => paymentsApi.retryRefund(id),
        applyRefund,
        "payments.refund_retried",
      ),
    resolve: (action: PaymentResolutionAction, evidence: string) =>
      run(
        () => paymentsApi.resolvePayment(id, { action, evidence }),
        onPaymentChange,
        "payments.resolved",
      ),
    linkInvoice: (invoiceId: string) =>
      run(
        () => paymentsApi.linkInvoice(id, { invoiceId }),
        onPaymentChange,
        "payments.invoice_linked",
      ),
  };
}
