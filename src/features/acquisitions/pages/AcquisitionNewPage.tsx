import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionNewPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("data.newAcquisition", "New Acquisition")} />;
}
