const KEY = "guest-last-payment-id";

export function parsePaymentId(value: string | null): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function rememberPayment(paymentId: number) {
  localStorage.setItem(KEY, String(paymentId));
}

export function getRememberedPayment() {
  return parsePaymentId(localStorage.getItem(KEY));
}

export function forgetPayment() {
  localStorage.removeItem(KEY);
}
