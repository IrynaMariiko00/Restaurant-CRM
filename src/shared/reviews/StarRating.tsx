import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";

type StarRatingProps = {
  value: number;
  onChange?: (value: number) => void;
  disabled?: boolean;
};

export function StarRating({ value, onChange, disabled }: StarRatingProps) {
  const { t } = useTranslation();

  return (
    <div
      className="flex items-center gap-1"
      role={onChange ? "radiogroup" : "img"}
      aria-label={t("reviews.stars", { count: value })}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        const icon = (
          <Star
            className={`${onChange ? "h-8 w-8" : "h-4 w-4"} ${
              active
                ? "fill-[var(--warning-color)] text-[var(--warning-color)]"
                : "text-[var(--border-color)]"
            }`}
            aria-hidden
          />
        );

        return onChange ? (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={t("reviews.stars", { count: star })}
            disabled={disabled}
            className="cursor-pointer border-none bg-transparent p-0.5"
            onClick={() => onChange(star)}
          >
            {icon}
          </button>
        ) : (
          <span key={star}>{icon}</span>
        );
      })}
    </div>
  );
}
