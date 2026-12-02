import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonOriginalHabitatPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.originalHabitat", "Original Habitat")} />;
}
