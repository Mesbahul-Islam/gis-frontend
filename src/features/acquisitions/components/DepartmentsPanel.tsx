import { Card } from "@astryxdesign/core/Card";
import { Text } from "@astryxdesign/core/Text";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Placeholder for the acquisition's departments (the old SidebarDepartments).
 * AB3 replaces the body; the props stay as they are.
 */
export function DepartmentsPanel({ acquisitionId }: { acquisitionId: number | string }) {
  const { t } = useLanguage();
  return (
    <Card padding={4} data-acquisition-id={String(acquisitionId)}>
      <Text color="secondary">{t("common.notMigratedYet", "Not migrated yet")}</Text>
    </Card>
  );
}
