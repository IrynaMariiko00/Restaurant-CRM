import { ordersApi } from "@/api/orders";
import { useResource } from "@/hooks/useResource";
import { ORDERS_PAGE_SIZE, STAFF_REFRESH_MS } from "@/shared/orders/constants";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";

export function useOrdersList() {
  const { t } = useTranslation();
  const fetcher = useCallback(
    () => ordersApi.getOrders({ page: 0, size: ORDERS_PAGE_SIZE }),
    [],
  );
  const { data, isLoading, error } = useResource({
    fetcher,
    errorMessage: t("orders.list_load_error"),
    refreshMs: STAFF_REFRESH_MS,
  });

  return { orders: data?.items ?? [], isLoading, loadError: error };
}
