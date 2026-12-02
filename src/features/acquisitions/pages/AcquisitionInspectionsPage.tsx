import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionInspectionsPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.inspections", "Inspections")} />;
}
