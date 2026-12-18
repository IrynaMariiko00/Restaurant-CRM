import { useTranslation } from "react-i18next";

export function EmptyOrder() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
      <svg
        viewBox="0 0 200 160"
        className="h-40 w-52 text-[var(--color-violet-blue)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <ellipse
          cx="100"
          cy="88"
          rx="92"
          ry="64"
          fill="currentColor"
          fillOpacity="0.07"
          stroke="none"
        />
        <circle cx="100" cy="90" r="44" fill="var(--bg-primary)" />
        <circle cx="100" cy="90" r="28" strokeOpacity="0.35" />
        <path d="M32 50v22a9 9 0 0 0 18 0V50M41 50v80" />
        <path d="M164 130V50c-10 6-14 20-14 38h14" />
        <path d="M88 96q12 10 24 0" />
        <path d="M89 82h.01M111 82h.01" strokeWidth="6" />
        <path d="M88 32q-6-8 0-16M101 30q-6-8 0-16M114 32q-6-8 0-16" strokeOpacity="0.5" />
      </svg>
      <p className="text-lg font-bold text-[var(--primary-text)]">
        {t("orders.guest_empty_title")}
      </p>
      <p className="muted-text">{t("orders.guest_empty_lead")}</p>
    </div>
  );
}
