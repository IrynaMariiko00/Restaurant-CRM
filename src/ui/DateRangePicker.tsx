import { CalendarDays } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { enUS, uk } from "react-day-picker/locale";
import { useTranslation } from "react-i18next";
import "react-day-picker/style.css";
import { useDismiss } from "@/hooks/useDismiss";
import { formatDate, fromDateString, toDateString } from "@/shared/dates";
import { prefersUkrainian } from "@/shared/menu/localeCopy";

type DateRangePickerProps = {
  from: string;
  to: string;
  placeholder: string;
  shape?: "default" | "pill";
  onChange: (from: string, to: string) => void;
};

export function DateRangePicker({
  from,
  to,
  placeholder,
  shape = "default",
  onChange,
}: DateRangePickerProps) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);

  const selected: DateRange | undefined = from
    ? { from: fromDateString(from), to: to ? fromDateString(to) : undefined }
    : undefined;

  const label =
    from || to
      ? `${formatDate(from, language) || "…"} – ${formatDate(to, language) || "…"}`
      : placeholder;

  const handleSelect = (range: DateRange | undefined) => {
    onChange(
      range?.from ? toDateString(range.from) : "",
      range?.to ? toDateString(range.to) : "",
    );
    if (range?.from && range.to) close();
  };

  return (
    <div
      ref={rootRef}
      className={`form-select form-select--sm date-range-picker${
        open ? " form-select--open" : ""
      }${shape === "pill" ? " form-select--pill" : ""}`}
    >
      <button
        type="button"
        className="form-select__trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span
          className={`form-select__value${
            from || to ? "" : " form-select__value--placeholder"
          }`}
        >
          {label}
        </span>
        <CalendarDays className="form-select__chevron" aria-hidden />
      </button>

      {open && (
        <div className="date-range-picker__popover" role="dialog">
          <DayPicker
            mode="range"
            selected={selected}
            onSelect={handleSelect}
            locale={prefersUkrainian(language) ? uk : enUS}
            defaultMonth={selected?.from}
          />
        </div>
      )}
    </div>
  );
}
