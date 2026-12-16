"use client";

import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";

export interface ClearHistoryDialogProps {
  open: boolean;
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ClearHistoryDialog({ open, count, onCancel, onConfirm }: ClearHistoryDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title="Clear search history?"
      description={`This removes ${count === 1 ? "the 1 saved PRR" : `all ${count} saved PRRs`} from this browser. It can’t be undone.`}
      actions={
        <>
          <Button variant="secondary" onClick={onCancel} autoFocus>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Clear history
          </Button>
        </>
      }
    />
  );
}
