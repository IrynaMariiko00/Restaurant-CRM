import { ordersApi } from "@/api/orders";
import { useFeedback } from "@/context/useFeedback";
import { useResource } from "@/hooks/useResource";
import { GUEST_REFRESH_MS } from "@/shared/orders/constants";
import type { UpdateOrderItemRequest } from "@/types/order";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export function useGuestOrder() {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [busyItemId, setBusyItemId] = useState<number | null>(null);

  const {
    data: current,
    setData,
    isLoading,
    error,
  } = useResource({
    fetcher: ordersApi.getGuestCurrentOrder,
    errorMessage: t("orders.guest_load_error"),
    refreshMs: GUEST_REFRESH_MS,
  });

  const updateItem = async (itemId: number, changes: UpdateOrderItemRequest) => {
    setBusyItemId(itemId);
    try {
      const response = await ordersApi.updateGuestOrderItem(itemId, changes);
      if (response.success && response.data) {
        setData(response.data);
      } else {
        feedback.error(response.errors?.[0] ?? t("orders.item_update_error"));
      }
    } finally {
      setBusyItemId(null);
    }
  };

  return { current, isLoading, loadError: error, busyItemId, updateItem };
}
