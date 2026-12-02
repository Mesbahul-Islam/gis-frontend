import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonGlobalDistributionPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.globalDistribution", "Global Distribution")} />;
}
