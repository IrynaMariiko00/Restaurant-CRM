import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { paymentsApi } from "@/api/payments";
import { useFeedback } from "@/context/useFeedback";
import { getItemTotal } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import type { OrderItem } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

type PayDialogProps = {
  items: OrderItem[];
  onClose: () => void;
};

export function PayDialog({ items, onClose }: PayDialogProps) {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const formatMoney = useOrderMoney();
  const [selected, setSelected] = useState(() => items.map((item) => item.id));
  const [tip, setTip] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsSubmitting(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const chosen = items.filter((item) => selected.includes(item.id));
  const tipAmount = Number(tip.trim().replace(",", ".") || 0);
  const isTipValid = Number.isFinite(tipAmount) && tipAmount >= 0;
  const total =
    chosen.reduce((sum, item) => sum + getItemTotal(item), 0) +
    (isTipValid ? tipAmount : 0);
  const currency = items[0]?.currency;

  const toggle = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id],
    );
  };

  const pay = async () => {
    if (chosen.length === 0) {
      feedback.error(t("payments.pick_items"));
      return;
    }
    if (!isTipValid) {
      feedback.error(t("payments.tip_invalid"));
      return;
    }

    setIsSubmitting(true);
    const response = await paymentsApi.createPayment({
      orderItemsIds: chosen.map((item) => item.id),
      ...(tipAmount > 0 ? { tipAmount } : {}),
    });

    if (response.success && response.data?.pageUrl) {
      window.location.assign(response.data.pageUrl);
      return;
    }

    feedback.error(response.errors?.[0] ?? t("payments.create_error"));
    setIsSubmitting(false);
  };

  return (
    <ConfirmDialog
      open
      stackedActions
      title={t("payments.pay_title")}
      description={
        <div className="flex flex-col gap-3">
          <div className="flex max-h-60 flex-col gap-2 overflow-y-auto">
            {items.map((item) => (
              <label key={item.id} className="check-card">
                <input
                  type="checkbox"
                  checked={selected.includes(item.id)}
                  onChange={() => toggle(item.id)}
                  className="h-4 w-4 accent-[var(--color-violet-blue)]"
                />
                <span className="flex-1 text-sm text-[var(--primary-text)]">
                  {item.itemNameSnapshot} ×{item.quantity}
                </span>
                <span className="text-sm text-[var(--primary-text)]">
                  {formatMoney(getItemTotal(item), item.currency)}
                </span>
              </label>
            ))}
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="payment-tip">
              {t("payments.tip_label")}
            </label>
            <input
              id="payment-tip"
              inputMode="decimal"
              className={`form-input${isTipValid ? "" : " form-input--error"}`}
              value={tip}
              onChange={(event) => setTip(event.target.value)}
            />
          </div>
          <p className="order-summary__total">{formatMoney(total, currency)}</p>
        </div>
      }
      confirmLabel={t("payments.pay_confirm")}
      cancelLabel={t("common.cancel")}
      isLoading={isSubmitting}
      onConfirm={() => void pay()}
      onCancel={onClose}
    />
  );
}
