import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { scheduleApi } from "@/api/schedule";
import { useResource } from "@/hooks/useResource";
import type { WeekDay } from "@/types/schedule";

const JS_WEEK: WeekDay[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

const shortTime = (value: string) => value.slice(0, 5);

export function OpeningHours() {
  const { t } = useTranslation();
  const { data } = useResource({
    fetcher: scheduleApi.getWorkingDays,
    errorMessage: t("schedule.load_error"),
  });
  const days = data?.items ?? [];

  if (!days.some((day) => day.isActive)) return null;

  const today = JS_WEEK[new Date().getDay()];

  return (
    <section className="rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-light)] px-6 py-5">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[var(--primary-text)]">
        <Clock
          className="h-5 w-5 text-[var(--color-violet-blue)]"
          aria-hidden
        />
        {t("schedule.hours_title")}
      </h2>
      <ul className="flex flex-col gap-1.5 text-sm">
        {days.map((day) => {
          const isToday = day.day === today;
          return (
            <li
              key={day.id}
              className={`flex justify-between ${
                isToday
                  ? "font-bold text-[var(--color-violet-blue)]"
                  : "text-[var(--secondary-text)]"
              }`}
            >
              <span>{t(`schedule.days.${day.day}`)}</span>
              <span>
                {day.isActive
                  ? `${shortTime(day.openAt)} — ${shortTime(day.closeAt)}`
                  : t("schedule.closed_day")}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
