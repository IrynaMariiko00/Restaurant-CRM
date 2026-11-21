import { useTranslation } from "react-i18next";

type HistoryPagerProps = {
  page: number;
  pageCount: number;
  disabled: boolean;
  onChange: (page: number) => void;
};

export function HistoryPager({
  page,
  pageCount,
  disabled,
  onChange,
}: HistoryPagerProps) {
  const { t } = useTranslation();

  if (pageCount <= 1) return null;

  return (
    <div className="orders-pager">
      <button
        type="button"
        className="btn-ghost"
        disabled={disabled || page === 0}
        onClick={() => onChange(page - 1)}
      >
        {t("orders.page_prev")}
      </button>
      <span>{t("orders.page_of", { page: page + 1, total: pageCount })}</span>
      <button
        type="button"
        className="btn-ghost"
        disabled={disabled || page + 1 >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        {t("orders.page_next")}
      </button>
    </div>
  );
}
