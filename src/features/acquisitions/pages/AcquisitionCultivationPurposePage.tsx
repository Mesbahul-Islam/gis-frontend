import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionCultivationPurposePage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.cultivationPurpose", "Cultivation Purpose")} />;
}
