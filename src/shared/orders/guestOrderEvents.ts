import type { GuestCurrentOrder } from "@/types/order";

const EVENT = "guest-order-changed";

export function emitGuestOrderChange(order: GuestCurrentOrder) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: order }));
}

export function onGuestOrderChange(
  listener: (order: GuestCurrentOrder) => void,
) {
  const handle = (event: Event) => {
    listener((event as CustomEvent<GuestCurrentOrder>).detail);
  };
  window.addEventListener(EVENT, handle);
  return () => window.removeEventListener(EVENT, handle);
}
