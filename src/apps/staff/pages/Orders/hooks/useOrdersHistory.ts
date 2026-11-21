import { ordersApi } from "@/api/orders";
import { useResource } from "@/hooks/useResource";
import type { OrderStatus } from "@/types/order";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

export type OrdersHistoryStatusFilter = "ALL" | OrderStatus;

export type HistoryFilters = {
  status: OrdersHistoryStatusFilter;
  from: string;
  to: string;
};

const PAGE_SIZE = 20;

function toDateTime(date: string, time: string) {
  return date ? `${date}T${time}` : undefined;
}

export function useOrdersHistory() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<HistoryFilters>({
    status: "ALL",
    from: "",
    to: "",
  });
  const [page, setPage] = useState(0);

  const fetcher = useCallback(
    () =>
      ordersApi.getOrderHistory({
        page,
        size: PAGE_SIZE,
        sort: "id,desc",
        status: filters.status === "ALL" ? undefined : filters.status,
        from: toDateTime(filters.from, "00:00:00"),
        to: toDateTime(filters.to, "23:59:59"),
      }),
    [filters, page],
  );
  const { data, isLoading, error } = useResource({
    fetcher,
    errorMessage: t("orders.history_load_error"),
  });

  const updateFilters = (changes: Partial<HistoryFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
    setPage(0);
  };

  return {
    orders: data?.items ?? [],
    pageCount: Math.max(1, Math.ceil((data?.meta.total ?? 0) / PAGE_SIZE)),
    filters,
    page,
    setPage,
    updateFilters,
    isLoading,
    loadError: error,
  };
}
