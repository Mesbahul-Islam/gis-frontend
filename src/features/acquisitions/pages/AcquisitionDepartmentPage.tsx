import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AcquisitionDepartmentPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("acquisitions.tabs.department", "Department")} />;
}
