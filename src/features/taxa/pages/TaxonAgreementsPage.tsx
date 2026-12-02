import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonAgreementsPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("taxa.tabs.agreements", "Agreements")} />;
}
