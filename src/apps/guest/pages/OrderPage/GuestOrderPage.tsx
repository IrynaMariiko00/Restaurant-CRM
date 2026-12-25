import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import {
  flattenOrderItems,
  getFulfillmentStatus,
  isItemPaid,
  isItemEditable,
  sumOrderItems,
} from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import type { OrderItem, UpdateOrderItemRequest } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { PageLoader } from "@/ui/PageLoader";
import { EditCommentDialog } from "./components/EditCommentDialog";
import { EditQuantityDialog } from "./components/EditQuantityDialog";
import { EmptyOrder } from "./components/EmptyOrder";
import { GuestOrderItem, type GuestItemAction } from "./components/GuestOrderItem";
import { GuestReviewPrompt } from "./components/GuestReviewPrompt";
import { PayDialog } from "./components/PayDialog";
import { useGuestOrder } from "./hooks/useGuestOrder";

const NO_ORDER_ERROR = /order not found/i;

type PendingAction = { type: GuestItemAction; item: OrderItem };

export const GuestOrderPage = () => {
  const { t } = useTranslation();
  const { tableId } = useParams<{ tableId: string }>();
  const formatMoney = useOrderMoney();
  const { current, isLoading, loadError, busyItemId, updateItem } =
    useGuestOrder();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [isPaying, setPaying] = useState(false);

  const homeTo = `/table/${tableId}`;
  const menuTo = `${homeTo}/menu`;

  const header = (
    <header className="guest-order__header">
      <Link to={homeTo} className="back-link">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("orders.guest_back")}
      </Link>
      <h1 className="guest-order__title">{t("orders.guest_title")}</h1>
    </header>
  );

  if (isLoading) {
    return (
      <main className="guest-order">
        {header}
        <PageLoader />
      </main>
    );
  }

  if (!current) {
    return (
      <main className="guest-order">
        {header}
        {loadError && !NO_ORDER_ERROR.test(loadError) ? (
          <p className="text-center error-text">{loadError}</p>
        ) : (
          <EmptyOrder />
        )}
        <Link to={menuTo} className="btn-accent guest-order__cta">
          {t("orders.guest_open_menu")}
        </Link>
      </main>
    );
  }

  const groups = current.order.orderItemsByGuests ?? [];
  const mine = flattenOrderItems(
    groups.filter((group) => group.guestId === current.thisGuestId),
  );
  const others = groups.filter((group) => group.guestId !== current.thisGuestId);

  const payable = mine.filter((item) => {
    const status = getFulfillmentStatus(item);
    return (status === "CONFIRMED" || status === "SERVED") && !isItemPaid(item);
  });

  const applyChanges = async (changes: UpdateOrderItemRequest) => {
    if (!pending) return;
    await updateItem(pending.item.id, changes);
    setPending(null);
  };

  const renderItems = (items: OrderItem[], isOwn: boolean) => (
    <ul className="order-items order-items--plain">
      {items.map((item) => (
        <GuestOrderItem
          key={item.id}
          item={item}
          dishTo={`${menuTo}/${item.menuItemId}`}
          canEdit={isOwn && isItemEditable(item)}
          onAction={(type) => setPending({ type, item })}
        />
      ))}
    </ul>
  );

  return (
    <main className="guest-order guest-order--filled">
      {header}

      <section className="order-guest">
        <h2 className="order-guest__title">{t("orders.guest_mine")}</h2>
        {mine.length === 0 ? (
          <p className="empty-state">{t("orders.guest_mine_empty")}</p>
        ) : (
          renderItems(mine, true)
        )}
      </section>

      {others.map((group) => (
        <section key={group.guestId} className="order-guest order-guest--other">
          <h2 className="order-guest__title">
            {t("orders.guest_other", { id: group.guestId })}
          </h2>
          {renderItems(group.orderItems, false)}
        </section>
      ))}

      <GuestReviewPrompt />

      <div className="guest-order__total">
        <p className="order-summary__label">{t("orders.guest_my_total")}</p>
        <p className="order-summary__total">
          {formatMoney(sumOrderItems(mine))}
        </p>
        {others.length > 0 && (
          <p className="order-summary__meta">
            {t("orders.guest_table_total", {
              total: formatMoney(sumOrderItems(flattenOrderItems(groups))),
            })}
          </p>
        )}
      </div>

      <div className="guest-order__actions">
        <Link
          to={menuTo}
          className={payable.length > 0 ? "btn-ghost" : "btn-accent"}
        >
          {t("orders.guest_add_more")}
        </Link>
        {payable.length > 0 && (
          <button
            type="button"
            className="btn-accent"
            onClick={() => setPaying(true)}
          >
            {t("payments.pay")}
          </button>
        )}
      </div>

      {isPaying && (
        <PayDialog items={payable} onClose={() => setPaying(false)} />
      )}
      {pending?.type === "quantity" && (
        <EditQuantityDialog
          item={pending.item}
          isLoading={busyItemId === pending.item.id}
          onSave={(quantity) => void applyChanges({ quantity })}
          onClose={() => setPending(null)}
        />
      )}
      {pending?.type === "comment" && (
        <EditCommentDialog
          item={pending.item}
          isLoading={busyItemId === pending.item.id}
          onSave={(clientComment) => void applyChanges({ clientComment })}
          onClose={() => setPending(null)}
        />
      )}
      {pending?.type === "remove" && (
        <ConfirmDialog
          open
          tone="danger"
          title={t("orders.guest_remove_title")}
          description={
            <p>
              {t("orders.guest_remove_lead", { name: pending.item.itemNameSnapshot })}
            </p>
          }
          confirmLabel={t("orders.guest_remove_confirm")}
          cancelLabel={t("orders.keep_item")}
          isLoading={busyItemId === pending.item.id}
          onConfirm={() => void applyChanges({ isCancelled: true })}
          onCancel={() => setPending(null)}
        />
      )}
    </main>
  );
};
