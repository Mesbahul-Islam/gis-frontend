import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SupplierDetailPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("suppliers.detailTitle", "Supplier")} />;
}
