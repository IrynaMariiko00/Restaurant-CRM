import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { menuItemsApi } from "@/api/menuItems";
import { getMenuItemCopy } from "@/shared/menu/itemCopy";
import { MENU_PICKER_SIZE } from "@/shared/orders/constants";
import type { MenuItem } from "@/types/menuItem";
import type { AddOrderItemEmployeeRequest } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { FormSelect } from "@/ui/FormSelect";

type AddOrderItemDialogProps = {
  guestIds: number[];
  onClose: () => void;
  onSubmit: (data: AddOrderItemEmployeeRequest) => Promise<string | null>;
};

export function AddOrderItemDialog({
  guestIds,
  onClose,
  onSubmit,
}: AddOrderItemDialogProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  const [menuItemId, setMenuItemId] = useState("");
  const [guest, setGuest] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const response = await menuItemsApi.getMenuItems({ page: 0, size: MENU_PICKER_SIZE });
      if (cancelled) return;
      const items = response.success && response.data ? response.data.items : [];
      setMenuItems(items.filter((item) => item.isAvailable !== false));
      setIsLoadingMenu(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async () => {
    const parsedQuantity = Number(quantity);
    if (!menuItemId) {
      setError(t("orders.add_item_pick_dish"));
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError(t("orders.add_item_quantity_invalid"));
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const message = await onSubmit({
      menuItemId: Number(menuItemId),
      quantity: parsedQuantity,
      ...(guest ? { guestId: Number(guest) } : {}),
      ...(comment.trim() ? { employeeComment: comment.trim() } : {}),
    });
    setIsSubmitting(false);

    if (message) setError(message);
    else onClose();
  };

  return (
    <ConfirmDialog
      open
      title={t("orders.add_item_title")}
      description={
        <div className="order-form">
          <div className="form-field">
            <label htmlFor="order-add-dish" className="form-label">
              {t("orders.add_item_dish")}
            </label>
            <FormSelect
              id="order-add-dish"
              value={menuItemId}
              disabled={isLoadingMenu || isSubmitting}
              placeholder={
                isLoadingMenu ? t("common.waiting") : t("orders.add_item_pick_dish")
              }
              options={menuItems.map((item) => ({
                value: String(item.id),
                label: getMenuItemCopy(item, language).name || t("menu.untitled"),
              }))}
              onChange={setMenuItemId}
            />
          </div>

          <div className="form-field">
            <label htmlFor="order-add-guest" className="form-label">
              {t("orders.add_item_guest")}
            </label>
            <FormSelect
              id="order-add-guest"
              value={guest}
              disabled={isSubmitting}
              placeholder={t("orders.add_item_new_guest")}
              options={guestIds.map((id) => ({
                value: String(id),
                label: t("orders.guest_label", { id }),
              }))}
              onChange={setGuest}
            />
          </div>

          <div className="form-field">
            <label htmlFor="order-add-quantity" className="form-label">
              {t("orders.add_item_quantity")}
            </label>
            <input
              id="order-add-quantity"
              type="number"
              className="form-input"
              min={1}
              step={1}
              value={quantity}
              disabled={isSubmitting}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="order-add-comment" className="form-label">
              {t("orders.add_item_comment")}
            </label>
            <textarea
              id="order-add-comment"
              className="form-input menu-studio__textarea"
              rows={2}
              value={comment}
              disabled={isSubmitting}
              onChange={(event) => setComment(event.target.value)}
            />
          </div>

          {error && <p className="confirm-dialog__error">{error}</p>}
        </div>
      }
      confirmLabel={t("orders.add_item_confirm")}
      cancelLabel={t("common.cancel")}
      isLoading={isSubmitting}
      onConfirm={() => void submit()}
      onCancel={onClose}
    />
  );
}
