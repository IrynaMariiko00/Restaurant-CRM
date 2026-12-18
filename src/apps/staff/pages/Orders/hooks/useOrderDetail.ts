import { ordersApi } from "@/api/orders";
import { useFeedback } from "@/context/useFeedback";
import { useResource } from "@/hooks/useResource";
import { STAFF_ORDERS_PATH, STAFF_REFRESH_MS } from "@/shared/orders/constants";
import type {
  AddOrderItemEmployeeRequest,
  CloseOrderManuallyRequest,
  GuestOrderItems,
  OrderResponse,
  UpdateOrderItemEmployeeRequest,
} from "@/types/order";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export function useOrderDetail(orderId: number) {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const fetcher = useCallback(() => ordersApi.getOrder(orderId), [orderId]);
  const {
    data: order,
    setData,
    isLoading,
    error,
  } = useResource({
    fetcher,
    errorMessage: t("orders.detail_load_error"),
    refreshMs: STAFF_REFRESH_MS,
    enabled: Number.isFinite(orderId),
  });

  const applyGroups = (groups: GuestOrderItems[]) =>
    setData((prev) => prev && { ...prev, orderItemsByGuests: groups });

  const refresh = async () => {
    const response = await ordersApi.getOrder(orderId);
    if (response.success && response.data) setData(response.data);
  };

  const updateItem = async (
    itemId: number,
    changes: UpdateOrderItemEmployeeRequest,
  ) => {
    setIsUpdating(true);
    try {
      const response = await ordersApi.updateOrderItem(itemId, changes);
      if (response.success && response.data) {
        applyGroups(response.data);
      } else {
        feedback.error(response.errors?.[0] ?? t("orders.item_update_error"));
        await refresh();
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const addItem = async (data: AddOrderItemEmployeeRequest) => {
    const response = await ordersApi.addOrderItem(orderId, data);
    if (!response.success || !response.data) {
      return response.errors?.[0] ?? t("orders.add_item_error");
    }
    applyGroups(response.data);
    feedback.success(t("orders.add_item_success"));
    return null;
  };

  const reassign = async (employeeId: number) => {
    const response = await ordersApi.reassignOrderEmployee(orderId, {
      employeeId,
    });
    if (!response.success || !response.data) {
      return response.errors?.[0] ?? t("orders.reassign_error");
    }
    setData(response.data);
    feedback.success(t("orders.reassign_success"));
    return null;
  };

  const close = async (request: () => Promise<OrderResponse>) => {
    setIsClosing(true);
    try {
      const response = await request();
      if (!response.success) {
        return response.errors?.[0] ?? t("orders.close_error");
      }
      feedback.success(t("orders.close_success"));
      navigate(STAFF_ORDERS_PATH, { replace: true });
      return null;
    } finally {
      setIsClosing(false);
    }
  };

  const closeOrder = () => close(() => ordersApi.closeOrder(orderId));

  const closeOrderManually = (data: CloseOrderManuallyRequest) =>
    close(() => ordersApi.closeOrderManually(orderId, data));

  return {
    order,
    isLoading,
    loadError: error,
    isUpdating,
    isClosing,
    updateItem,
    addItem,
    reassign,
    closeOrder,
    closeOrderManually,
  };
}
