import { useEffect, useState } from "react";
import { Circle, CircleCheck, Pencil } from "lucide-react";
import { useTranslation } from "react-i18next";
import { paymentsApi } from "@/api/payments";
import { useFeedback } from "@/context/useFeedback";
import { getItemTotal } from "@/shared/orders/orderItems";
import { useOrderMoney } from "@/shared/orders/useOrderMoney";
import { rememberPayment } from "@/shared/reviews/lastPayment";
import { FieldError } from "@/shared/validation/FieldError";
import type { OrderItem } from "@/types/order";
import { ConfirmDialog } from "@/ui/ConfirmDialog";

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
  const percentOf = (percent: string) =>
    Math.round(subtotal * Number(percent)) / 100;
  const isCustomTip = tipMode === "custom";
  const customText = customTip.trim();
  const isTipValid =
    !isCustomTip || customText === "" || TIP_PATTERN.test(customText);
  const tipAmount = isCustomTip
    ? isTipValid
      ? Number(customText.replace(",", "."))
      : 0
    : percentOf(tipMode);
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
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex max-h-60 flex-col gap-1.5 overflow-y-auto">
              {items.map((item) => {
                const isOn = selected.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => toggle(item.id)}
                    className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                      isOn
                        ? "bg-[color-mix(in_srgb,var(--color-violet-blue),transparent_90%)]"
                        : "bg-[var(--bg-light)] opacity-60"
                    }`}
                  >
                    {isOn ? (
                      <CircleCheck className="h-5 w-5 shrink-0 text-[var(--color-violet-blue)]" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-[var(--secondary-text)]" />
                    )}
                    <span className="flex-1 text-sm font-medium text-[var(--primary-text)]">
                      {item.itemNameSnapshot}
                      <span className="ml-1.5 text-[var(--secondary-text)]">
                        ×{item.quantity}
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-[var(--primary-text)]">
                      {formatMoney(getItemTotal(item), item.currency)}
                    </span>
                  </button>
                );
              })}
            </div>
            <FieldError
              message={chosen.length === 0 ? t("payments.pick_items") : null}
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="form-label">{t("payments.tip_label")}</p>
            <div className="grid grid-cols-4 gap-2">
              {TIP_PERCENTS.map((percent) => {
                const isOn = tipMode === percent;
                return (
                  <button
                    key={percent}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => setTipMode(percent)}
                    className={`flex flex-col items-center gap-0.5 rounded-2xl border px-1 py-2.5 transition-colors ${
                      isOn
                        ? "border-[var(--color-violet-blue)] bg-[color-mix(in_srgb,var(--color-violet-blue),transparent_90%)]"
                        : "border-[var(--border-color)] bg-[var(--bg-light)]"
                    }`}
                  >
                    <span
                      className={`text-base font-bold ${
                        isOn
                          ? "text-[var(--color-violet-blue)]"
                          : "text-[var(--primary-text)]"
                      }`}
                    >
                      {percent}%
                    </span>
                    <span className="text-xs text-[var(--secondary-text)]">
                      {formatMoney(percentOf(percent), currency)}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-pressed={isCustomTip}
              onClick={() => setTipMode(isCustomTip ? "0" : "custom")}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                isCustomTip
                  ? "border-transparent text-[var(--color-violet-blue)]"
                  : "border-dashed border-[var(--border-color)] text-[var(--primary-text)] hover:border-[var(--color-violet-blue)] hover:text-[var(--color-violet-blue)]"
              }`}
            >
              <Pencil className="h-4 w-4" />
              {t("payments.tip_custom")}
            </button>
            {isCustomTip && (
              <div>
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

          <div className="flex flex-col gap-1.5 border-t border-dashed border-[var(--border-color)] pt-4 text-sm text-[var(--secondary-text)]">
            <div className="flex justify-between">
              <span>{t("payments.amount_order")}</span>
              <span>{formatMoney(subtotal, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("payments.amount_tip")}</span>
              <span>{formatMoney(tipAmount, currency)}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-semibold text-[var(--primary-text)]">
                {t("orders.total")}
              </span>
              <span className="order-summary__total">
                {formatMoney(total, currency)}
              </span>
            </div>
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
