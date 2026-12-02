import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function PlacementsPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("sidebar.placements", "Placements")} />;
}
