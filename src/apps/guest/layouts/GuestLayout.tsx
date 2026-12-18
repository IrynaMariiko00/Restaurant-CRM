import { ordersApi } from "@/api/orders";
import { GuestCartButton } from "@/apps/guest/components/GuestCartButton";
import { PageLoader } from "@/ui/PageLoader";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Outlet, useLocation, useParams } from "react-router-dom";

export const GuestLayout = () => {
  const { t } = useTranslation();
  const { tableId } = useParams<{ tableId: string }>();
  const { pathname } = useLocation();
  const isOrderPage = pathname.endsWith("/order");
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const id = Number(tableId);

    const load = async () => {
      if (!Number.isFinite(id) || id <= 0) {
        setError(t("guest.table_invalid"));
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await ordersApi.getGuestCurrentOrder();
        if (cancelled) return;

        if (
          !response.success ||
          !response.data ||
          response.data.order.diningTableId !== id
        ) {
          setIsReady(false);
          setError(response.errors?.[0] ?? t("guest.table_unavailable"));
          return;
        }

        setIsReady(true);
      } catch {
        if (!cancelled) {
          setIsReady(false);
          setError(t("guest.table_unavailable"));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [tableId, t]);

  if (isLoading) {
    return (
      <div className="guest-layout-wrapper flex min-h-svh items-center justify-center">
        <PageLoader />
      </div>
    );
  }

  if (error || !isReady) {
    return (
      <div className="guest-layout-wrapper flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="error-text">
          {error ?? t("guest.table_unavailable")}
        </p>
        <Link
          to="/"
          className="btn-link text-sm"
        >
          {t("guest.table_join_back")}
        </Link>
      </div>
    );
  }

  return (
    <div className="guest-layout-wrapper">
      <Outlet />
      {!isOrderPage && (
        <GuestCartButton to={`/table/${tableId}/order`} />
      )}
    </div>
  );
};
