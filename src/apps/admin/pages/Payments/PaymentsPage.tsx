import { useTranslation } from "react-i18next";
import { AdminPageShell } from "@/apps/admin/components/AdminPageShell";
import { HistoryPager } from "@/apps/staff/pages/Orders/components/HistoryPager";
import { FilterTabs } from "@/ui/FilterTabs";
import { PageLoader } from "@/ui/PageLoader";
import { PaymentDetails } from "./components/PaymentDetails";
import { PaymentsTable } from "./components/PaymentsTable";
import { usePayments } from "./hooks/usePayments";

export const PaymentsPage = () => {
  const { t } = useTranslation();
  const {
    view,
    changeView,
    page,
    setPage,
    pageCount,
    payments,
    isLoading,
    loadError,
    selected,
    openPayment,
    closePayment,
    syncingId,
    sync,
    applyPayment,
  } = usePayments();

  return (
    <AdminPageShell
      title={t("payments.title")}
      subtitle={t("payments.subtitle")}
    >
      <div className="mb-4">
        <FilterTabs
          ariaLabel={t("payments.title")}
          value={view}
          onChange={changeView}
          options={[
            { value: "ALL", label: t("payments.tab_all") },
            {
              value: "RECONCILIATION",
              label: t("payments.tab_reconciliation"),
            },
          ]}
        />
      </div>

      <div className={selected ? "order-detail" : undefined}>
        <div className="order-detail__main">
          {isLoading ? (
            <PageLoader />
          ) : loadError ? (
            <p className="text-center error-text">{loadError}</p>
          ) : payments.length === 0 ? (
            <p className="empty-state">{t("payments.empty")}</p>
          ) : (
            <PaymentsTable
              payments={payments}
              onSelect={(id) => void openPayment(id)}
            />
          )}

          <HistoryPager
            page={page}
            pageCount={pageCount}
            disabled={isLoading}
            onChange={setPage}
          />
        </div>

        {selected && (
          <div className="order-detail__side">
            <PaymentDetails
              payment={selected}
              isSyncing={syncingId === selected.paymentId}
              onSync={() => void sync(selected.paymentId)}
              onPaymentChange={applyPayment}
              onClose={closePayment}
            />
          </div>
        )}
      </div>
    </AdminPageShell>
  );
};
