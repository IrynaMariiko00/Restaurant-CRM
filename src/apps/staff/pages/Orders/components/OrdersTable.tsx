import { useTranslation } from "react-i18next";
import type { Order } from "@/types/order";
import { OrderHistoryRow } from "./OrderHistoryRow";

const COLUMNS = [
  "col_order",
  "col_table",
  "col_status",
  "col_opened",
  "col_closed",
  "col_employee",
];

type OrdersTableProps = {
  orders: Order[];
};

export function OrdersTable({ orders }: OrdersTableProps) {
  const { t } = useTranslation();

  return (
    <div className="orders-table-wrap">
      <table className="orders-table">
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column}>{t(`orders.${column}`)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderHistoryRow key={order.id} order={order} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
