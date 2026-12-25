import { ChevronDown } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { useDismiss } from "@/hooks/useDismiss";

export type FormSelectOption = {
  value: string;
  label: string;
};

type FormSelectProps = {
  id?: string;
  value: string;
  options: FormSelectOption[];
  placeholder: string;
  searchable?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  size?: "default" | "sm";
  shape?: "default" | "pill";
  "aria-required"?: boolean;
  onChange: (value: string) => void;
};

function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .replace(/[_/\s]+/g, " ")
    .trim();
}

export function FormSelect({
  id,
  value,
  options,
  placeholder,
  searchable = false,
  disabled = false,
  required = false,
  error = false,
  size = "default",
  shape = "default",
  "aria-required": ariaRequired,
  onChange,
}: FormSelectProps) {
  const { t } = useTranslation();
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listId = `${selectId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [isOpenState, setOpen] = useState(false);
  const open = isOpenState && !disabled;
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const active = menu?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (menu && active) {
      const menuTop = menu.getBoundingClientRect().top;
      const { top, height } = active.getBoundingClientRect();
      menu.scrollTop += top - menuTop - (menu.clientHeight - height) / 2;
    }
  }, [open]);

  const needle = normalizeSearch(query);
  const visibleOptions = needle
    ? options.filter((option) => normalizeSearch(option.label).includes(needle))
    : options;

  const selected = options.find((option) => option.value === value);
  const displayLabel = selected?.label || placeholder;

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);

  const openMenu = () => {
    setQuery("");
    setOpen(true);
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (needle && visibleOptions.length > 0) pick(visibleOptions[0].value);
  };

  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (
      event.key === "ArrowDown" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      openMenu();
    }
  };

  return (
    <div
      ref={rootRef}
      className={`form-select${open ? " form-select--open" : ""}${
        disabled ? " form-select--disabled" : ""
      }${error ? " form-select--error" : ""}${size === "sm" ? " form-select--sm" : ""}${shape === "pill" ? " form-select--pill" : ""}`}
    >
      <button
        id={selectId}
        type="button"
        className="form-select__trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-required={ariaRequired ?? required}
        onClick={() => {
          if (disabled) return;
          if (open) close();
          else openMenu();
        }}
        onKeyDown={onTriggerKeyDown}
      >
        <span
          className={`form-select__value${
            selected ? "" : " form-select__value--placeholder"
          }`}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className="form-select__chevron"
          aria-hidden
          strokeWidth={2.25}
        />
      </button>

      {open && (
        <ul
          ref={menuRef}
          id={listId}
          className="form-select__menu"
          role="listbox"
          tabIndex={-1}
        >
          {searchable ? (
            <li role="presentation" className="form-select__search">
              <input
                type="search"
                className="form-input"
                value={query}
                placeholder={t("common.search")}
                aria-label={t("common.search")}
                autoComplete="off"
                autoFocus
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onSearchKeyDown}
              />
            </li>
          ) : (
            <li role="presentation">
              <button
                type="button"
                role="option"
                className={`form-select__option${!value ? " form-select__option--active" : ""}`}
                aria-selected={!value}
                onClick={() => pick("")}
              >
                {placeholder}
              </button>
            </li>
          )}
          {visibleOptions.length === 0 && (
            <li role="presentation" className="form-select__empty">
              {t("common.nothing_found")}
            </li>
          )}
          {visibleOptions.map((option) => {
            const active = option.value === value;
            return (
              <li key={option.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  className={`form-select__option${
                    active ? " form-select__option--active" : ""
                  }`}
                  aria-selected={active}
                  onClick={() => pick(option.value)}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
