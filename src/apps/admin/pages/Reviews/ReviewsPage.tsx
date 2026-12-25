import { useTranslation } from "react-i18next";
import { AdminPageShell } from "@/apps/admin/components/AdminPageShell";
import { HistoryPager } from "@/apps/staff/pages/Orders/components/HistoryPager";
import { formatOrderDateTime } from "@/shared/orders/orderItems";
import { StarRating } from "@/shared/reviews/StarRating";
import { PageLoader } from "@/ui/PageLoader";
import { useReviews } from "./hooks/useReviews";

const COLUMNS = ["col_rating", "col_comment", "col_order", "col_created"];

export const ReviewsPage = () => {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const { reviews, page, setPage, pageCount, isLoading, loadError } =
    useReviews();

  return (
    <AdminPageShell title={t("reviews.title")} subtitle={t("reviews.subtitle")}>
      {isLoading ? (
        <PageLoader />
      ) : loadError ? (
        <p className="text-center error-text">{loadError}</p>
      ) : reviews.length === 0 ? (
        <p className="empty-state">{t("reviews.empty")}</p>
      ) : (
        <div className="orders-table-wrap">
          <table className="orders-table orders-table--auto">
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column}>{t(`reviews.${column}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td>
                    <StarRating value={review.rating} />
                  </td>
                  <td className="min-w-64 whitespace-normal!">
                    {review.comment ?? "—"}
                  </td>
                  <td>#{review.orderId}</td>
                  <td>{formatOrderDateTime(review.createdAt, language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <HistoryPager
        page={page}
        pageCount={pageCount}
        disabled={isLoading}
        onChange={setPage}
      />
    </AdminPageShell>
  );
};
