import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionTarkastusmerkintaPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.tarkastusmerkinta", "Inspection Marks")} />;
}
