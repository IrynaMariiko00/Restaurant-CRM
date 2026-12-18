import { Loader2, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { createIdempotencyKey, ordersApi } from "@/api/orders";
import { useFeedback } from "@/context/useFeedback";
import { emitGuestOrderChange } from "@/shared/orders/guestOrderEvents";

type MenuDishQuickAddProps = {
  itemId: number;
  name: string;
};

export function MenuDishQuickAdd({ itemId, name }: MenuDishQuickAddProps) {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const keyRef = useRef<string | null>(null);

  const add = async () => {
    keyRef.current ??= createIdempotencyKey();
    setIsSubmitting(true);

    try {
      const response = await ordersApi.addGuestOrderItem(
        { menuItemId: itemId, quantity: 1 },
        keyRef.current,
      );

      if (!response.success) {
        feedback.error(response.errors?.[0] ?? t("orders.guest_add_error"));
        return;
      }

      keyRef.current = null;
      if (response.data) emitGuestOrderChange(response.data);
      feedback.success(t("orders.guest_add_success"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="menu-dish-menu">
      <button
        type="button"
        className="menu-dish-menu__trigger"
        aria-label={`${t("guest.add_to_order")}: ${name}`}
        title={t("guest.add_to_order")}
        disabled={isSubmitting}
        onClick={() => void add()}
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Plus className="h-4 w-4" aria-hidden />
        )}
      </button>
    </div>
  );
}
