import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { AdminPageShell } from "@/apps/admin/components/AdminPageShell";
import {
  flattenOrderItems,
  formatOrderDateTime,
} from "@/shared/orders/orderItems";
import type { OrderItemEmployeeStatus } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { PageLoader } from "@/ui/PageLoader";
import { AddOrderItemDialog } from "./components/AddOrderItemDialog";
import { BackToOrdersLink } from "./components/BackToOrdersLink";
import { CloseManuallyDialog } from "./components/CloseManuallyDialog";
import { CloseOrderDialog } from "./components/CloseOrderDialog";
import { OrderGuestGroups } from "./components/OrderGuestGroups";
import { OrderItemEditor } from "./components/OrderItemEditor";
import { OrderPayments } from "./components/OrderPayments";
import { OrderSummary } from "./components/OrderSummary";
import { OrderToolbar } from "./components/OrderToolbar";
import { ReassignOrderDialog } from "./components/ReassignOrderDialog";
import { useOrderDetail } from "./hooks/useOrderDetail";
import { useOrderItemsView } from "./hooks/useOrderItemsView";

type Dialog = "add" | "close" | "manual" | "cancel" | "reassign";

export const OrderDetailPage = () => {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const orderId = Number(useParams().id);
  const {
    order,
    isLoading,
    loadError,
    isUpdating,
    isClosing,
    updateItem,
    addItem,
    reassign,
    closeOrder,
    closeOrderManually,
  } = useOrderDetail(orderId);

  const groups = order?.orderItemsByGuests ?? [];
  const {
    statusFilter,
    setStatusFilter,
    visibleGroups,
    selectedItem,
    toggleSelected,
    clearSelection,
  } = useOrderItemsView(groups);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const closeDialog = () => setDialog(null);

  if (isLoading || !order) {
    return (
      <AdminPageShell
        title={t("orders.detail_title")}
        subtitle={t("orders.detail_desc")}
      >
        <BackToOrdersLink />
        {isLoading ? (
          <PageLoader />
        ) : (
          <p className="text-center error-text">
            {loadError ?? t("orders.detail_load_error")}
          </p>
        )}
      </AdminPageShell>
    );
  }

  const handleStatus = (id: number, status: OrderItemEmployeeStatus) => {
    if (status === "CANCELED") setDialog("cancel");
    else void updateItem(id, { orderItemStatusDto: status });
  };

  const confirmCancel = async (id: number) => {
    await updateItem(id, { orderItemStatusDto: "CANCELED" });
    closeDialog();
  };

  return (
    <AdminPageShell
      title={t("orders.detail_heading", {
        order: order.id,
        table: order.diningTableId,
      })}
      subtitle={`${t("orders.opened_at")}: ${formatOrderDateTime(order.createdAt, language)}`}
    >
      <BackToOrdersLink />

      <OrderToolbar
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onReassign={() => setDialog("reassign")}
        onAdd={() => setDialog("add")}
      />

      <div className="order-detail">
        <div className="order-detail__main">
          <OrderGuestGroups
            groups={visibleGroups}
            isOrderEmpty={groups.length === 0}
            selectedId={selectedItem?.id ?? null}
            isUpdating={isUpdating}
            onToggle={toggleSelected}
          />
          <OrderSummary
            items={flattenOrderItems(groups)}
            onCloseManually={() => setDialog("manual")}
            onClose={() => setDialog("close")}
          />
        </div>

        <div className="order-detail__side">
          {selectedItem && (
            <OrderItemEditor
              item={selectedItem}
              isUpdating={isUpdating}
              onStatus={(status) => handleStatus(selectedItem.id, status)}
              onSave={(changes) => void updateItem(selectedItem.id, changes)}
              onClose={clearSelection}
            />
          )}
          <OrderPayments orderId={orderId} />
        </div>
      </div>

      {dialog === "add" && (
        <AddOrderItemDialog
          guestIds={groups.map((group) => group.guestId)}
          onClose={closeDialog}
          onSubmit={addItem}
        />
      )}
      {dialog === "reassign" && (
        <ReassignOrderDialog
          currentEmployeeId={order.employeeId}
          onClose={closeDialog}
          onSubmit={reassign}
        />
      )}
      {dialog === "close" && (
        <CloseOrderDialog
          isLoading={isClosing}
          onClose={closeDialog}
          onSubmit={closeOrder}
        />
      )}
      {dialog === "manual" && (
        <CloseManuallyDialog
          isLoading={isClosing}
          onClose={closeDialog}
          onSubmit={closeOrderManually}
        />
      )}
      {dialog === "cancel" && selectedItem && (
        <ConfirmDialog
          open
          size="wide"
          tone="danger"
          title={t("orders.cancel_item_title")}
          description={
            <p>
              {t("orders.cancel_item_lead", {
                name: selectedItem.itemNameSnapshot,
              })}
            </p>
          }
          confirmLabel={t("orders.cancel_item_confirm")}
          cancelLabel={t("orders.keep_item")}
          isLoading={isUpdating}
          onConfirm={() => void confirmCancel(selectedItem.id)}
          onCancel={closeDialog}
        />
      )}
    </AdminPageShell>
  );
};
