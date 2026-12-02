import { Banner } from "@astryxdesign/core/Banner";
import { ApiError } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * An error banner. Shows the backend's `detail` for an `ApiError` (e.g. a 422
 * validation message) and a generic, translated message for anything else.
 */
export function ErrorState({ error }: { error: unknown }) {
  const { t } = useLanguage();
  const message =
    error instanceof ApiError
      ? error.detail
      : t("common.genericError", "Something went wrong. Please try again.");
  return <Banner status="error" title={message} container="card" />;
}
