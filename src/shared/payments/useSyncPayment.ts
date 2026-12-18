import { useState } from "react";
import { useTranslation } from "react-i18next";
import { paymentsApi } from "@/api/payments";
import { useFeedback } from "@/context/useFeedback";
import type { Payment } from "@/types/payment";

export function canSyncPayment(payment: Payment) {
  return payment.method === "ONLINE" && payment.status === "PENDING";
}

export function useSyncPayment(onSynced: (payment: Payment) => void) {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [syncingId, setSyncingId] = useState<number | null>(null);

  const sync = async (id: number) => {
    setSyncingId(id);
    try {
      const response = await paymentsApi.syncPayment(id);
      if (!response.success || !response.data) {
        feedback.error(response.errors?.[0] ?? t("payments.sync_error"));
        return;
      }
      onSynced(response.data);
      if (response.data.lastSyncError) {
        feedback.error(response.data.lastSyncError);
      } else {
        feedback.success(t("payments.sync_success"));
      }
    } finally {
      setSyncingId(null);
    }
  };

  return { syncingId, sync };
}
