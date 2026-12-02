import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonPlannedHabitatPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.plannedHabitat", "Planned Habitat")} />;
}
