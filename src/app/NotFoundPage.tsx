import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotFoundPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("common.pageNotFound", "Page not found")} />;
}
