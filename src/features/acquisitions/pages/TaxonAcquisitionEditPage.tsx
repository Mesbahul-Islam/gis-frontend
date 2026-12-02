import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxonAcquisitionEditPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.editAcquisition", "Edit Acquisition")} />;
}
