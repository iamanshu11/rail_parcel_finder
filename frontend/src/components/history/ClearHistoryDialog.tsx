"use client";

import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { useI18n } from "@/components/i18n/I18nProvider";
import { format } from "@/lib/i18n/format";

export interface ClearHistoryDialogProps {
  open: boolean;
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ClearHistoryDialog({ open, count, onCancel, onConfirm }: ClearHistoryDialogProps) {
  const { t } = useI18n();
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={t.history.clearTitle}
      description={count === 1 ? t.history.clearOne : format(t.history.clearMany, { count })}
      actions={
        <>
          <Button variant="secondary" onClick={onCancel} autoFocus>
            {t.history.cancel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {t.history.confirmClear}
          </Button>
        </>
      }
    />
  );
}
