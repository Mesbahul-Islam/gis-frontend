import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SupplierNewPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("suppliers.titleNew", "New Supplier")} />;
}
