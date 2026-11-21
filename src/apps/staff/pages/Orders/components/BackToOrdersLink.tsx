import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { STAFF_ORDERS_PATH } from "@/shared/orders/constants";

export function BackToOrdersLink() {
  const { t } = useTranslation();

  return (
    <Link to={STAFF_ORDERS_PATH} className="back-link mb-4">
      <ArrowLeft className="h-4 w-4" aria-hidden />
      {t("orders.back_to_list")}
    </Link>
  );
}
