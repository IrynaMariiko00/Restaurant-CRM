import { useTranslation } from "react-i18next";
import type { GuestOrderItems } from "@/types/order";
import { OrderItemRow } from "./OrderItemRow";

type OrderGuestGroupsProps = {
  groups: GuestOrderItems[];
  isOrderEmpty: boolean;
  selectedId: number | null;
  isUpdating: boolean;
  onToggle: (id: number) => void;
};

export function OrderGuestGroups({
  groups,
  isOrderEmpty,
  selectedId,
  isUpdating,
  onToggle,
}: OrderGuestGroupsProps) {
  const { t } = useTranslation();

  if (groups.length === 0) {
    return (
      <p className="empty-state">
        {t(isOrderEmpty ? "orders.detail_empty" : "orders.items_filter_empty")}
      </p>
    );
  }

  return (
    <div className="order-guests">
      {groups.map((group) => (
        <section key={group.guestId} className="order-guest order-guest--card">
          <h2 className="order-guest__title">
            {t("orders.guest_label", { id: group.guestId })}
          </h2>
          <ul className="order-items order-items--plain">
            {group.orderItems.map((item) => (
              <OrderItemRow
                key={item.id}
                item={item}
                selected={item.id === selectedId}
                isBusy={isUpdating && item.id === selectedId}
                onSelect={() => onToggle(item.id)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
