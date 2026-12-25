import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AdminPageShell } from "@/apps/admin/components/AdminPageShell";
import { FieldError } from "@/shared/validation/FieldError";
import { FormSelect } from "@/ui/FormSelect";
import { PageLoader } from "@/ui/PageLoader";
import { Switch } from "@/ui/Switch";
import { useSchedule } from "./hooks/useSchedule";

const STEP_MINUTES = 15;

const TIME_SLOTS = Array.from(
  { length: (24 * 60) / STEP_MINUTES },
  (_, index) => {
    const minutes = index * STEP_MINUTES;
    const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
    const mm = String(minutes % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  },
);

const timeOptions = (current: string) =>
  Array.from(new Set([...TIME_SLOTS, current]))
    .filter(Boolean)
    .sort()
    .map((time) => ({ value: time, label: time }));

export const ScheduleManagementPage = () => {
  const { t } = useTranslation();
  const {
    rows,
    isLoading,
    loadError,
    isDirty,
    isSaving,
    canSave,
    updateDraft,
    reset,
    save,
  } = useSchedule();

  return (
    <AdminPageShell
      title={t("admin.schedule_title")}
      subtitle={t("admin.schedule_desc")}
    >
      {isLoading ? (
        <PageLoader />
      ) : loadError ? (
        <p className="text-center error-text">{loadError}</p>
      ) : rows.length === 0 ? (
        <p className="empty-state">{t("schedule.empty")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="divide-y divide-[var(--border-color)] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-light)]">
            {rows.map(({ day, draft, error }) => (
              <li key={day.id} className="px-4 py-3">
                <div className="grid min-h-11 grid-cols-[6.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[9rem_1fr_auto] sm:gap-6">
                  <span className="font-semibold text-[var(--primary-text)]">
                    {t(`schedule.days.${day.day}`)}
                  </span>
                  {draft.isActive ? (
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="flex-1">
                        <FormSelect
                          size="sm"
                          value={draft.openAt}
                          placeholder={t("schedule.col_open")}
                          disabled={isSaving}
                          error={Boolean(error)}
                          options={timeOptions(draft.openAt)}
                          onChange={(openAt) => updateDraft(day, { openAt })}
                        />
                      </div>
                      <span className="text-[var(--secondary-text)]">—</span>
                      <div className="flex-1">
                        <FormSelect
                          size="sm"
                          value={draft.closeAt}
                          placeholder={t("schedule.col_close")}
                          disabled={isSaving}
                          error={Boolean(error)}
                          options={timeOptions(draft.closeAt)}
                          onChange={(closeAt) => updateDraft(day, { closeAt })}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-[var(--secondary-text)]">
                      {t("schedule.closed_day")}
                    </span>
                  )}
                  <Switch
                    checked={draft.isActive}
                    label={
                      draft.isActive
                        ? t("schedule.open_day")
                        : t("schedule.closed_day")
                    }
                    onChange={(isActive) => updateDraft(day, { isActive })}
                  />
                </div>
                <FieldError message={error} />
              </li>
            ))}
          </ul>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-ghost btn-sm"
              disabled={!isDirty || isSaving}
              onClick={reset}
            >
              {t("schedule.reset")}
            </button>
            <button
              type="button"
              className="btn-accent btn-sm"
              disabled={!canSave}
              onClick={() => void save()}
            >
              {isSaving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              )}
              {t("schedule.save")}
            </button>
          </div>
        </div>
      )}
    </AdminPageShell>
  );
};
