import { useTranslation } from "react-i18next";
import { useImageUrl } from "@/hooks/useImageUrl";

type MenuDishImageProps = {
  imageId?: number | null;
  alt: string;
  className?: string;
};

export const MenuDishImage = ({
  imageId,
  alt,
  className = "",
}: MenuDishImageProps) => {
  const { t } = useTranslation();
  const url = useImageUrl(imageId);
  const hasImage = imageId != null && imageId > 0;

  return (
    <div className={className}>
      {url ? (
        <img src={url} alt={alt} className="menu-dish-image" />
      ) : hasImage ? (
        <div className="menu-dish-image menu-dish-image--empty" aria-hidden />
      ) : (
        <div
          className="menu-dish-image menu-dish-image--empty menu-dish-image--missing"
          role="img"
          aria-label={t("menu.photo_missing_title")}
        >
          <svg
            viewBox="0 0 120 100"
            className="menu-dish-image__art"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="60" cy="52" r="34" fill="var(--bg-primary)" />
            <circle cx="60" cy="52" r="21" strokeOpacity="0.35" />
            <path d="M12 22v16a7 7 0 0 0 14 0V22M19 22v56" />
            <path d="M104 78V22c-8 5-11 15-11 28h11" />
            <path d="M49 44h.01M71 44h.01" strokeWidth="6" />
            <path d="M50 64q10-9 20 0" />
          </svg>
          <p className="menu-dish-image__title">{t("menu.photo_missing_title")}</p>
          <p className="menu-dish-image__lead">{t("menu.photo_missing_lead")}</p>
        </div>
      )}
    </div>
  );
};
