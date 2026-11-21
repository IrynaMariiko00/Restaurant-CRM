import { MoreVertical, type LucideIcon } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDismiss } from "@/hooks/useDismiss";

export type OrderItemMenuAction = {
  key: string;
  label: string;
  icon: LucideIcon;
  danger?: boolean;
  onSelect: () => void;
};

type OrderItemActionsMenuProps = {
  actions: OrderItemMenuAction[];
};

export function OrderItemActionsMenu({ actions }: OrderItemActionsMenuProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);

  return (
    <div
      ref={rootRef}
      className={`menu-dish-menu menu-dish-menu--inline${
        open ? " menu-dish-menu--open" : ""
      }`}
    >
      <button
        type="button"
        className="menu-dish-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t("orders.item_actions")}
        onClick={() => setOpen((prev) => !prev)}
      >
        <MoreVertical className="h-4 w-4" aria-hidden />
      </button>

      {open && (
        <div id={menuId} className="menu-dish-menu__dropdown" role="menu">
          {actions.map(({ key, label, icon: Icon, danger, onSelect }) => (
            <button
              key={key}
              type="button"
              role="menuitem"
              className={`menu-dish-menu__item${
                danger ? " menu-dish-menu__item--danger" : ""
              }`}
              onClick={() => {
                setOpen(false);
                onSelect();
              }}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
