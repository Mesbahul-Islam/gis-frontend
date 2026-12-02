import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonEnvironmentalIndicatorPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.environmentalIndicator", "Environmental Indicator")} />;
}
