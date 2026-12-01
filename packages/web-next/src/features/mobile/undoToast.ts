// Desktop's showUndoNotification: a toast with an Undo action.
import { toast } from '#components/ui/Toast';
import { undo } from '#lib/undo';

export function undoToast(message: string, undoLabel: string) {
  toast(message, { action: { label: undoLabel, run: () => void undo() } });
}
