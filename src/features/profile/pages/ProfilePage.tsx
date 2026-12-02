import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ProfilePage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("sidebar.profile", "Profile")} />;
}
