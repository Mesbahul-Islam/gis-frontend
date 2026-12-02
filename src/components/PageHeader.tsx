import type { ReactNode } from "react";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";

/** A page title (level-1 heading) with optional actions at the end of the row. */
export function PageHeader({ title, actions }: { title: ReactNode; actions?: ReactNode }) {
  return (
    <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
      <Heading level={1}>{title}</Heading>
      {actions ? (
        <HStack gap={2} vAlign="center" wrap="wrap">
          {actions}
        </HStack>
      ) : null}
    </HStack>
  );
}
