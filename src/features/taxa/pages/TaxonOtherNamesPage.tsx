import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonOtherNamesPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.otherNames", "Other Names")} />;
}
