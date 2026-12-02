import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonFinnishHabitatPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.finnishHabitat", "Finnish Habitat")} />;
}
