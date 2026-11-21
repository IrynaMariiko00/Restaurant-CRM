import { History } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { AdminPageShell } from "@/apps/admin/components/AdminPageShell";
import { STAFF_ORDERS_HISTORY_PATH } from "@/shared/orders/constants";
import { PageLoader } from "@/ui/PageLoader";
import { OrderCard } from "./components/OrderCard";
import { useOrdersList } from "./hooks/useOrdersList";

export const OrdersListPage = () => {
  const { t } = useTranslation();
  const { orders, isLoading, loadError } = useOrdersList();

  return (
    <AdminPageShell
      title={t("orders.list_title")}
      subtitle={t("orders.list_desc")}
    >
      <div className="orders-page">
        <div className="orders-page__toolbar">
          <Link
            to={STAFF_ORDERS_HISTORY_PATH}
            className="btn-ghost btn-sm orders-page__link"
          >
            <History className="h-4 w-4" aria-hidden />
            {t("orders.history_link")}
          </Link>
        </div>

        {isLoading ? (
          <PageLoader />
        ) : loadError ? (
          <p className="text-center error-text">
            {loadError}
          </p>
        ) : orders.length === 0 ? (
          <p className="empty-state">{t("orders.list_empty")}</p>
        ) : (
          <ul className="orders-grid">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminPageShell>
  );
};
