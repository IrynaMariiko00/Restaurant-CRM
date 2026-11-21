import { useTranslation } from "react-i18next";
import type { OrderStatus } from "@/types/order";
import { DateRangePicker } from "@/ui/DateRangePicker";
import { FormSelect } from "@/ui/FormSelect";
import type { HistoryFilters } from "../hooks/useOrdersHistory";

const STATUS_OPTIONS: OrderStatus[] = ["OPENED", "CLOSED"];

type OrdersHistoryFiltersProps = {
  filters: HistoryFilters;
  onChange: (changes: Partial<HistoryFilters>) => void;
};

export function OrdersHistoryFilters({
  filters,
  onChange,
}: OrdersHistoryFiltersProps) {
  const { t } = useTranslation();
  const isFiltered =
    filters.status !== "ALL" || filters.from !== "" || filters.to !== "";

  return (
    <div className="orders-page__toolbar">
      <div className="orders-filter">
        <FormSelect
          size="sm"
          shape="pill"
          value={filters.status === "ALL" ? "" : filters.status}
          placeholder={t("orders.history_all_statuses")}
          options={STATUS_OPTIONS.map((status) => ({
            value: status,
            label: t(`orders.status.${status}`),
          }))}
          onChange={(value) =>
            onChange({ status: value === "" ? "ALL" : (value as OrderStatus) })
          }
        />
      </div>

      <div className="orders-filter orders-filter--wide">
        <DateRangePicker
          shape="pill"
          from={filters.from}
          to={filters.to}
          placeholder={t("orders.history_period")}
          onChange={(from, to) => onChange({ from, to })}
        />
      </div>

      {isFiltered && (
        <button
          type="button"
          className="btn-link text-sm orders-page__end"
          onClick={() => onChange({ status: "ALL", from: "", to: "" })}
        >
          {t("orders.history_reset")}
        </button>
      )}
    </div>
  );
}
