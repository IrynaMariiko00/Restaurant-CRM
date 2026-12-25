import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { reviewsApi } from "@/api/reviews";
import { useResource } from "@/hooks/useResource";

const PAGE_SIZE = 20;

export function useReviews() {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);

  const fetcher = useCallback(
    () => reviewsApi.getReviews({ page, size: PAGE_SIZE, sort: "createdAt,desc" }),
    [page],
  );
  const { data, isLoading, error } = useResource({
    fetcher,
    errorMessage: t("reviews.load_error"),
  });

  return {
    reviews: data?.items ?? [],
    page,
    setPage,
    pageCount: Math.max(1, Math.ceil((data?.meta.total ?? 0) / PAGE_SIZE)),
    isLoading,
    loadError: error,
  };
}
