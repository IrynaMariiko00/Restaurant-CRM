import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { paymentsApi } from "@/api/payments";
import { useFeedback } from "@/context/useFeedback";
import { useResource } from "@/hooks/useResource";
import { useSyncPayment } from "@/shared/payments/useSyncPayment";
import type { Payment } from "@/types/payment";

export type PaymentsView = "ALL" | "RECONCILIATION";

const PAGE_SIZE = 20;

export function usePayments() {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [view, setView] = useState<PaymentsView>("ALL");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Payment | null>(null);

  const fetcher = useCallback(() => {
    const params = { page, size: PAGE_SIZE, sort: "createdAt,desc" };
    return view === "ALL"
      ? paymentsApi.getPayments(params)
      : paymentsApi.getReconciliationPayments(params);
  }, [view, page]);
  const { data, setData, isLoading, error } = useResource({
    fetcher,
    errorMessage: t("payments.load_error"),
  });

  const changeView = (next: PaymentsView) => {
    setView(next);
    setPage(0);
    setSelected(null);
  };

  const openPayment = async (id: number) => {
    const response = await paymentsApi.getPayment(id);
    if (response.success && response.data) {
      setSelected(response.data);
    } else {
      feedback.error(response.errors?.[0] ?? t("payments.load_error"));
    }
  };

  const applyPayment = (payment: Payment) => {
    setSelected(payment);
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((item) =>
              item.paymentId === payment.paymentId ? payment : item,
            ),
          }
        : prev,
    );
  };

  const { syncingId, sync } = useSyncPayment(applyPayment);

  return {
    view,
    changeView,
    page,
    setPage,
    pageCount: Math.max(1, Math.ceil((data?.meta.total ?? 0) / PAGE_SIZE)),
    payments: data?.items ?? [],
    isLoading,
    loadError: error,
    selected,
    openPayment,
    closePayment: () => setSelected(null),
    syncingId,
    sync,
    applyPayment,
  };
}
