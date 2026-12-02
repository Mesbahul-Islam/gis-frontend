import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { useLanguage } from "@/contexts/LanguageContext";

/** Asks before deleting `itemLabel`. Closing the dialog any other way cancels. */
export function ConfirmDelete({
  open,
  onConfirm,
  onCancel,
  itemLabel,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  itemLabel: string;
}) {
  const { t } = useLanguage();
  return (
    <AlertDialog
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onCancel();
      }}
      title={t("common.confirmDeleteTitle", { item: itemLabel })}
      description={t("common.confirmDeleteDescription", "This cannot be undone.")}
      actionLabel={t("common.delete", "Delete")}
      cancelLabel={t("common.cancel", "Cancel")}
      onAction={onConfirm}
    />
  );
}
