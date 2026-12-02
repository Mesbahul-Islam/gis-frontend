import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ReportsPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("reports.title", "Reports")} />;
}
