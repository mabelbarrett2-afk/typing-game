import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (open) {
      cancelBtnRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1228]/70"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#172344] border border-[#E4E9F2] dark:border-[#3B4569] p-6 shadow-xl space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              destructive
                ? 'bg-[#FFEDEC] text-[#E45B68]'
                : 'bg-[#DDE1FF] text-[#3157D5]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2
              id="confirm-dialog-title"
              className="text-lg font-bold text-[#18233F] dark:text-white"
            >
              {title}
            </h2>
            <p className="text-sm text-[#5B657C] dark:text-[#A4AAC7] leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#E4E9F2] dark:border-[#3B4569] text-[#18233F] dark:text-white hover:bg-[#F5F7FC] dark:hover:bg-[#242F51]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-white ${
              destructive
                ? 'bg-[#E45B68] hover:bg-[#cc4552]'
                : 'bg-[#3157D5] hover:bg-[#2646b3]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
