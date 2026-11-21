import { useTranslation } from "react-i18next";
import { AdminPageShell } from "@/apps/admin/components/AdminPageShell";
import { PageLoader } from "@/ui/PageLoader";
import { BackToOrdersLink } from "./components/BackToOrdersLink";
import { HistoryPager } from "./components/HistoryPager";
import { OrdersHistoryFilters } from "./components/OrdersHistoryFilters";
import { OrdersTable } from "./components/OrdersTable";
import { useOrdersHistory } from "./hooks/useOrdersHistory";

export const OrdersHistoryPage = () => {
  const { t } = useTranslation();
  const {
    orders,
    pageCount,
    filters,
    page,
    setPage,
    updateFilters,
    isLoading,
    loadError,
  } = useOrdersHistory();

  return (
    <AdminPageShell
      title={t("orders.history_title")}
      subtitle={t("orders.history_desc")}
    >
      <BackToOrdersLink />
      <OrdersHistoryFilters filters={filters} onChange={updateFilters} />

      {isLoading ? (
        <PageLoader />
      ) : loadError ? (
        <p className="text-center error-text">{loadError}</p>
      ) : orders.length === 0 ? (
        <p className="empty-state">{t("orders.history_empty")}</p>
      ) : (
        <OrdersTable orders={orders} />
      )}

      <HistoryPager
        page={page}
        pageCount={pageCount}
        disabled={isLoading}
        onChange={setPage}
      />
    </AdminPageShell>
  );
};
