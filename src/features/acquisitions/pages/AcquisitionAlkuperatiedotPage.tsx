import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionAlkuperatiedotPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.originData", "Origin Data")} />;
}
