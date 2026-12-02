import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionOverviewPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.overview", "Overview")} />;
}
