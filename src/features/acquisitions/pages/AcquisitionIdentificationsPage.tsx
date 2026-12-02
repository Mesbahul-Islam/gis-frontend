import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionIdentificationsPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.identificationLog", "Identification Log")} />;
}
