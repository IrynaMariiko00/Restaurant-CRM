import { useState } from "react";
import { useTranslation } from "react-i18next";
import { scheduleApi } from "@/api/schedule";
import { useFeedback } from "@/context/useFeedback";
import { useResource } from "@/hooks/useResource";
import type { WorkingDay, WorkingDayRequest } from "@/types/schedule";

export type DayDraft = WorkingDayRequest;

const toInputTime = (value: string) => value.slice(0, 5);
const toApiTime = (value: string) => `${value}:00`;

const toDraft = (day: WorkingDay): DayDraft => ({
  isActive: day.isActive,
  openAt: toInputTime(day.openAt),
  closeAt: toInputTime(day.closeAt),
});

const getDraftError = (draft: DayDraft) => {
  if (!draft.isActive) return null;
  if (!draft.openAt || !draft.closeAt) return "schedule.time_required";
  if (draft.openAt >= draft.closeAt) return "schedule.time_order";
  return null;
};

export function useSchedule() {
  const { t } = useTranslation();
  const feedback = useFeedback();
  const [drafts, setDrafts] = useState<Record<number, DayDraft>>({});
  const [isSaving, setIsSaving] = useState(false);
  const { data, setData, isLoading, error } = useResource({
    fetcher: scheduleApi.getWorkingDays,
    errorMessage: t("schedule.load_error"),
  });

  const days = data?.items ?? [];
  const rows = days.map((day) => {
    const draft = drafts[day.id] ?? toDraft(day);
    const errorKey = getDraftError(draft);
    return { day, draft, error: errorKey ? t(errorKey) : null };
  });
  const isDirty = Object.keys(drafts).length > 0;
  const hasErrors = rows.some((row) => row.error);

  const updateDraft = (day: WorkingDay, patch: Partial<DayDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [day.id]: { ...(prev[day.id] ?? toDraft(day)), ...patch },
    }));
  };

  const reset = () => setDrafts({});

  const save = async () => {
    setIsSaving(true);
    const entries = Object.entries(drafts).map(([id, draft]) => ({
      id: Number(id),
      draft,
    }));
    const results = await Promise.all(
      entries.map(({ id, draft }) =>
        scheduleApi.updateWorkingDay(id, {
          isActive: draft.isActive,
          openAt: toApiTime(draft.openAt),
          closeAt: toApiTime(draft.closeAt),
        }),
      ),
    );
    setIsSaving(false);

    const saved = results.flatMap((result) =>
      result.success && result.data ? [result.data] : [],
    );
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map(
              (day) => saved.find((item) => item.id === day.id) ?? day,
            ),
          }
        : prev,
    );
    setDrafts((prev) => {
      const next = { ...prev };
      saved.forEach((item) => delete next[item.id]);
      return next;
    });

    const failed = results.find((result) => !result.success);
    if (failed) {
      feedback.error(failed.errors?.[0] ?? t("schedule.save_error"));
    } else {
      feedback.success(t("schedule.saved"));
    }
  };

  return {
    rows,
    isLoading,
    loadError: error,
    isDirty,
    isSaving,
    canSave: isDirty && !hasErrors && !isSaving,
    updateDraft,
    reset,
    save,
  };
}
