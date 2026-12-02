import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonListPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("sidebar.taxa", "Taxa")} />;
}
