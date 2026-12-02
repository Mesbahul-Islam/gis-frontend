import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useLanguage } from "@/contexts/LanguageContext";

/** Stand-in for a page that has not been migrated yet. */
export function PlaceholderPage({ title }: { title: string }) {
  const { t } = useLanguage();
  return (
    <VStack gap={2} padding={6}>
      <Heading level={1}>{title}</Heading>
      <Text color="secondary">{t("common.notMigratedYet", "Not migrated yet")}</Text>
    </VStack>
  );
}
