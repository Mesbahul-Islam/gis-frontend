import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionListPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("sidebar.acquisitions", "Acquisitions")} />;
}
