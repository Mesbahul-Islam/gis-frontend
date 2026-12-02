import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonPlantUsesPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.plantUses", "Plant Uses")} />;
}
