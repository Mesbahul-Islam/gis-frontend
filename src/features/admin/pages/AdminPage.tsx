import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AdminPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("sidebar.admin", "Admin")} />;
}
