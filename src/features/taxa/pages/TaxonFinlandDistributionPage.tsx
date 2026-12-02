import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonFinlandDistributionPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.finlandDistribution", "Finland Distribution")} />;
}
