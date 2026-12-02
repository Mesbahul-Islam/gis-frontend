import type { ReactNode } from "react";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";

/**
 * A page title with optional actions at the end of the row. `level` sets the
 * semantic heading level only (default 1); the title looks the same either way.
 * Inside the taxon/acquisition layouts the entity name uses level 2, so the tab
 * page's own title stays the page's only h1.
 */
export function PageHeader({
  title,
  actions,
  level = 1,
}: {
  title: ReactNode;
  actions?: ReactNode;
  level?: 1 | 2;
}) {
  return (
    <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
      <Heading level={1} accessibilityLevel={level}>
        {title}
      </Heading>
      {actions ? (
        <HStack gap={2} vAlign="center" wrap="wrap">
          {actions}
        </HStack>
      ) : null}
    </HStack>
  );
}
