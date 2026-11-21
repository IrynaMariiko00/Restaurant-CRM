import { ArrowRightLeft, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/useAuth";
import type { OrderItemFulfillmentStatus } from "@/types/order";
import { FilterTabs } from "@/ui/FilterTabs";
import type { StatusFilter } from "../hooks/useOrderItemsView";

const FULFILLMENT_FILTERS: OrderItemFulfillmentStatus[] = [
  "ORDERED",
  "CONFIRMED",
  "SERVED",
  "CANCELED",
];

type OrderToolbarProps = {
  statusFilter: StatusFilter;
  onStatusFilterChange: (filter: StatusFilter) => void;
  onReassign: () => void;
  onAdd: () => void;
};

export function OrderToolbar({
  statusFilter,
  onStatusFilterChange,
  onReassign,
  onAdd,
}: OrderToolbarProps) {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();

  const options: { value: StatusFilter; label: string }[] = [
    { value: "ALL", label: t("orders.history_filter.ALL") },
    ...FULFILLMENT_FILTERS.map((status) => ({
      value: status,
      label: t(`orders.fulfillment.${status}`),
    })),
  ];

  return (
    <div className="orders-page__toolbar">
      <FilterTabs
        options={options}
        value={statusFilter}
        onChange={onStatusFilterChange}
        ariaLabel={t("orders.items_filter_label")}
      />
      <div className="orders-page__end flex gap-2">
        {isAdmin && (
          <button type="button" className="btn-ghost" onClick={onReassign}>
            <ArrowRightLeft className="h-4 w-4" aria-hidden />
            {t("orders.reassign")}
          </button>
        )}
        <button type="button" className="btn-accent" onClick={onAdd}>
          <Plus className="h-4 w-4" aria-hidden />
          {t("orders.add_item")}
        </button>
      </div>
    </div>
  );
}
