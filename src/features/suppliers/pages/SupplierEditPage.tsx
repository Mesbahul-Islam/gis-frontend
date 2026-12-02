import { PlaceholderPage } from "@/components/PlaceholderPage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SupplierEditPage() {
  const { t } = useLanguage();
  return <PlaceholderPage title={t("suppliers.editTitle", "Edit Supplier")} />;
}
