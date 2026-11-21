import { useState } from "react";
import {
  flattenOrderItems,
  getFulfillmentStatus,
} from "@/shared/orders/orderItems";
import type {
  GuestOrderItems,
  OrderItemFulfillmentStatus,
} from "@/types/order";

export type StatusFilter = "ALL" | OrderItemFulfillmentStatus;

export function useOrderItemsView(groups: GuestOrderItems[]) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      orderItems: group.orderItems.filter(
        (item) =>
          statusFilter === "ALL" || getFulfillmentStatus(item) === statusFilter,
      ),
    }))
    .filter((group) => group.orderItems.length > 0);

  const selectedItem =
    flattenOrderItems(visibleGroups).find((item) => item.id === selectedId) ??
    null;

  return {
    statusFilter,
    setStatusFilter,
    visibleGroups,
    selectedItem,
    toggleSelected: (id: number) =>
      setSelectedId(id === selectedItem?.id ? null : id),
    clearSelection: () => setSelectedId(null),
  };
}
