import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionSamplesPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.sampleInformation", "Sample Information")} />;
}
