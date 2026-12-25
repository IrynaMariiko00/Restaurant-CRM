import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { paymentsApi } from "@/api/payments";
import { useFeedback } from "@/context/useFeedback";
import { getItemTotal } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import { rememberPayment } from "@/shared/reviews/lastPayment";
import { FieldError } from "@/shared/validation/FieldError";
import type { OrderItem } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { FilterTabs } from "@/ui/FilterTabs";

const TIP_PERCENTS = ["0", "5", "10", "15"] as const;
const TIP_PATTERN = /^\d{1,6}([.,]\d{1,2})?$/;

type TipMode = (typeof TIP_PERCENTS)[number] | "custom";

type PayDialogProps = {
  items: OrderItem[];
  onClose: () => void;
};

export function PayDialog({ items, onClose }: PayDialogProps) {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const formatMoney = useOrderMoney();
  const [selected, setSelected] = useState(() => items.map((item) => item.id));
  const [tipMode, setTipMode] = useState<TipMode>("10");
  const [customTip, setCustomTip] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsSubmitting(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const chosen = items.filter((item) => selected.includes(item.id));
  const subtotal = chosen.reduce((sum, item) => sum + getItemTotal(item), 0);
  const customText = customTip.trim();
  const isTipValid =
    tipMode !== "custom" || customText === "" || TIP_PATTERN.test(customText);
  const tipAmount =
    tipMode === "custom"
      ? isTipValid
        ? Number(customText.replace(",", "."))
        : 0
      : Math.round(subtotal * Number(tipMode)) / 100;
  const total = subtotal + tipAmount;
  const currency = items[0]?.currency;

  const toggle = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id],
    );
  };

  const pay = async () => {
    setIsSubmitting(true);
    const response = await paymentsApi.createPayment({
      orderItemsIds: chosen.map((item) => item.id),
      ...(tipAmount > 0 ? { tipAmount } : {}),
    });

    if (response.success && response.data?.pageUrl) {
      rememberPayment(response.data.paymentId);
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
        <div className="flex flex-col gap-4">
          <div>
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
            <FieldError
              message={chosen.length === 0 ? t("payments.pick_items") : null}
            />
          </div>

          <div className="form-field">
            <p className="form-label">{t("payments.tip_label")}</p>
            <FilterTabs
              ariaLabel={t("payments.tip_label")}
              value={tipMode}
              onChange={setTipMode}
              options={[
                ...TIP_PERCENTS.map((value) => ({ value, label: `${value}%` })),
                { value: "custom" as const, label: t("payments.tip_custom") },
              ]}
            />
            {tipMode === "custom" && (
              <div className="mt-2">
                <input
                  autoFocus
                  inputMode="decimal"
                  placeholder="0"
                  aria-label={t("payments.tip_custom")}
                  aria-invalid={!isTipValid}
                  className={`form-input${isTipValid ? "" : " form-input--error"}`}
                  value={customTip}
                  onChange={(event) => setCustomTip(event.target.value)}
                />
                <FieldError
                  message={isTipValid ? null : t("payments.tip_invalid")}
                />
              </div>
            )}
          </div>

          <ul className="order-side__fields">
            <li>
              <span>{t("payments.amount_order")}</span>
              <strong>{formatMoney(subtotal, currency)}</strong>
            </li>
            <li>
              <span>{t("payments.amount_tip")}</span>
              <strong>{formatMoney(tipAmount, currency)}</strong>
            </li>
          </ul>

          <div className="guest-order__total">
            <p className="order-summary__label">{t("orders.total")}</p>
            <p className="order-summary__total">
              {formatMoney(total, currency)}
            </p>
          </div>
        </div>
      }
      confirmLabel={t("payments.pay_confirm")}
      cancelLabel={t("common.cancel")}
      isLoading={isSubmitting}
      confirmDisabled={chosen.length === 0 || !isTipValid}
      onConfirm={() => void pay()}
      onCancel={onClose}
    />
  );
}
