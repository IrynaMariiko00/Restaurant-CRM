import { AdminPageShell } from "@/apps/admin/components/AdminPageShell";
import { AuthFormCard } from "@/components/auth/AuthFormCard";
import { ProfileTextField } from "@/apps/staff/pages/EmployeeProfilePage/components/ProfileTextField";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { FormSelect } from "@/ui/FormSelect";
import { PageLoader } from "@/ui/PageLoader";
import type { RestaurantRegion } from "@/types/restaurant";
import { RestaurantImageField } from "./components/RestaurantImageField";
import { useRestaurantSettings } from "./hooks/useRestaurantSettings";

const REGION_OPTIONS: { value: RestaurantRegion; labelKey: string }[] = [
  { value: "UKRAINE", labelKey: "admin.restaurant_region_ukraine" },
  { value: "EUROPE", labelKey: "admin.restaurant_region_europe" },
];

const TIME_ZONES = Intl.supportedValuesOf("timeZone");

export const RestaurantSettingsPage = () => {
  const {
    restaurant,
    name,
    defaultRegion,
    timeZone,
    logoPreviewUrl,
    backgroundPreviewUrl,
    fieldErrors,
    loadError,
    submitError,
    isLoading,
    isSubmitting,
    canSubmit,
    handleNameChange,
    handleRegionChange,
    handleTimeZoneChange,
    handleLogoChange,
    handleBackgroundChange,
    handleSubmit,
    confirmRegionOpen,
    setConfirmRegionOpen,
    confirmRegionChange,
    t,
  } = useRestaurantSettings();

  return (
    <AdminPageShell
      title={t("admin.restaurant_title")}
      subtitle={t("admin.restaurant_desc")}
    >
      {isLoading ? (
        <PageLoader />
      ) : loadError ? (
        <p className="text-center error-text">
          {loadError}
        </p>
      ) : (
        <div className="restaurant-settings">
          <AuthFormCard
            onSubmit={handleSubmit}
            submitText={
              isSubmitting
                ? t("admin.restaurant_saving")
                : t("admin.restaurant_save")
            }
            isLoading={isSubmitting}
            submitDisabled={!canSubmit}
            error={submitError}
            className="restaurant-settings__card"
            submitClassName="restaurant-settings__submit"
          >
            <div className="restaurant-settings__top">
              <RestaurantImageField
                id="restaurant-logo"
                label={t("admin.restaurant_logo")}
                previewUrl={logoPreviewUrl}
                error={fieldErrors.logo}
                variant="logo"
                onChange={handleLogoChange}
              />

              <div className="restaurant-settings__fields">
                <ProfileTextField
                  id="restaurant-name"
                  label={t("admin.restaurant_name")}
                  value={name}
                  error={fieldErrors.name ? t(fieldErrors.name) : null}
                  onChange={handleNameChange}
                />

                <div className="form-field">
                  <label className="form-label" htmlFor="restaurant-region">
                    {t("admin.restaurant_region")}
                  </label>
                  <FormSelect
                    id="restaurant-region"
                    value={defaultRegion}
                    placeholder={t("admin.restaurant_region")}
                    options={REGION_OPTIONS.map((option) => ({
                      value: option.value,
                      label: t(option.labelKey),
                    }))}
                    onChange={(value) =>
                      handleRegionChange(value as RestaurantRegion)
                    }
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="restaurant-timezone">
                    {t("admin.restaurant_timezone")}
                  </label>
                  <FormSelect
                    id="restaurant-timezone"
                    searchable
                    value={timeZone}
                    placeholder={t("admin.restaurant_timezone")}
                    options={Array.from(
                      new Set([timeZone, "Europe/Kyiv", ...TIME_ZONES]),
                    )
                      .filter(Boolean)
                      .sort()
                      .map((zone) => ({ value: zone, label: zone }))}
                    onChange={handleTimeZoneChange}
                  />
                </div>

                {restaurant && (
                  <ul className="restaurant-settings__meta">
                    <li>
                      <span>{t("admin.restaurant_language")}</span>
                      <strong>{restaurant.language}</strong>
                    </li>
                    <li>
                      <span>{t("admin.restaurant_currency")}</span>
                      <strong>{restaurant.currency}</strong>
                    </li>
                    <li>
                      <span>{t("admin.restaurant_payment")}</span>
                      <strong>{restaurant.paymentProvider}</strong>
                    </li>
                  </ul>
                )}
              </div>
            </div>

            <RestaurantImageField
              id="restaurant-background"
              label={t("admin.restaurant_background")}
              previewUrl={backgroundPreviewUrl}
              error={fieldErrors.backgroundImage}
              variant="background"
              onChange={handleBackgroundChange}
            />
          </AuthFormCard>

          <ConfirmDialog
            open={confirmRegionOpen}
            title={t("admin.restaurant_region_confirm_title")}
            description={<p>{t("admin.restaurant_region_confirm_lead")}</p>}
            confirmLabel={t("admin.restaurant_region_confirm")}
            cancelLabel={t("common.cancel")}
            isLoading={isSubmitting}
            onConfirm={() => {
              void confirmRegionChange();
            }}
            onCancel={() => {
              if (!isSubmitting) setConfirmRegionOpen(false);
            }}
          />
        </div>
      )}
    </AdminPageShell>
  );
};
