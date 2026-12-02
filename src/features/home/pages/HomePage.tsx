import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function HomePage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("sidebar.dashboard", "Dashboard")} />;
}
