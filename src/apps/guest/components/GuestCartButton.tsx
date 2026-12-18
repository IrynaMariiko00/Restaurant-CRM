import { ShoppingBag } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ordersApi } from "@/api/orders";
import { useResource } from "@/hooks/useResource";
import { GUEST_REFRESH_MS } from "@/shared/orders/constants";
import { onGuestOrderChange } from "@/shared/orders/guestOrderEvents";
import { countOrderItems, flattenOrderItems } from "@/shared/orders/orderItems";

export function GuestCartButton({ to }: { to: string }) {
  const { t } = useTranslation();
  const { data, setData } = useResource({
    fetcher: ordersApi.getGuestCurrentOrder,
    errorMessage: t("orders.guest_load_error"),
    refreshMs: GUEST_REFRESH_MS,
  });

  useEffect(() => onGuestOrderChange(setData), [setData]);

  const count = data
    ? countOrderItems(
        flattenOrderItems(
          (data.order.orderItemsByGuests ?? []).filter(
            (group) => group.guestId === data.thisGuestId,
          ),
        ),
      )
    : 0;

  return (
    <Link to={to} className="guest-cart-fab">
      <ShoppingBag className="h-5 w-5" aria-hidden />
      {t("orders.guest_cart")}
      {count > 0 && (
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-violet-blue)] px-1.5 text-xs font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
