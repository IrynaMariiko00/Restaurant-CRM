import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { employeeApi } from "@/api/employee";
import type { Employee } from "@/types/employee";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { FormSelect } from "@/ui/FormSelect";

type ReassignOrderDialogProps = {
  currentEmployeeId: number | null;
  onClose: () => void;
  onSubmit: (employeeId: number) => Promise<string | null>;
};

export function ReassignOrderDialog({
  currentEmployeeId,
  onClose,
  onSubmit,
}: ReassignOrderDialogProps) {
  const { t } = useTranslation();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
  const [employeeId, setEmployeeId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const response = await employeeApi.getAllEmployees({ page: 0, size: 100 });
      if (cancelled) return;
      if (response.success && response.data) {
        setEmployees(
          response.data.items.filter(
            (employee) =>
              employee.emailConfirmed &&
              !employee.isDeleted &&
              employee.id !== currentEmployeeId,
          ),
        );
      } else {
        setError(response.errors?.[0] ?? t("orders.reassign_load_error"));
      }
      setIsLoadingEmployees(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [currentEmployeeId, t]);

  const submit = async () => {
    if (!employeeId) {
      setError(t("orders.reassign_pick"));
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const message = await onSubmit(Number(employeeId));
    setIsSubmitting(false);

    if (message) setError(message);
    else onClose();
  };

  return (
    <ConfirmDialog
      open
      size="wide"
      title={t("orders.reassign_title")}
      description={
        <div className="order-form">
          <p>{t("orders.reassign_lead")}</p>
          <FormSelect
            shape="pill"
            value={employeeId}
            disabled={isLoadingEmployees || isSubmitting}
            placeholder={
              isLoadingEmployees ? t("common.waiting") : t("orders.reassign_pick")
            }
            options={employees.map((employee) => ({
              value: String(employee.id),
              label: `${employee.firstName} ${employee.lastName}`,
            }))}
            onChange={setEmployeeId}
          />
          {error && <p className="confirm-dialog__error">{error}</p>}
        </div>
      }
      confirmLabel={t("orders.reassign_confirm")}
      cancelLabel={t("common.cancel")}
      isLoading={isSubmitting}
      onConfirm={() => void submit()}
      onCancel={onClose}
    />
  );
}
