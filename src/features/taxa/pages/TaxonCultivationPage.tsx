import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonCultivationPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.cultivationData", "Cultivation Data")} />;
}
