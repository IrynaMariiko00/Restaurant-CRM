import { Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  disabled?: boolean;
  variant?: "default" | "large" | "responsive";
};

export function QuantityStepper({
  value,
  onChange,
  max,
  disabled = false,
  variant = "default",
}: QuantityStepperProps) {
  const { t } = useTranslation();

  return (
    <div className={`order-qty${variant === "default" ? "" : ` order-qty--${variant}`}`}>
      <button
        type="button"
        className="order-qty-btn"
        disabled={disabled || value <= 1}
        aria-label={t("orders.qty_decrease")}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="h-3.5 w-3.5" aria-hidden />
      </button>
      <span className="order-qty-value">{value}</span>
      <button
        type="button"
        className="order-qty-btn"
        disabled={disabled || (max != null && value >= max)}
        aria-label={t("orders.qty_increase")}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
