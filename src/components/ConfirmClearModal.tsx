import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmClearModalProps {
  isOpen: boolean;
  entryCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmClearModal({
  isOpen,
  entryCount,
  onConfirm,
  onCancel,
}: ConfirmClearModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B14]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-confirm-title"
      aria-describedby="clear-confirm-description"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#D8E4DC] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F2] text-[#B91C1C]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="clear-confirm-title" className="text-lg font-bold text-[#112219]">
              Clear all sales?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#455B4F] transition-colors hover:bg-[#EDF6F0] hover:text-[#112219] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p id="clear-confirm-description" className="mt-3 text-sm leading-relaxed text-[#455B4F]">
          This will remove all {entryCount} {entryCount === 1 ? 'sale' : 'sales'} from your list and
          clear your current report. You cannot undo this action.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="min-h-[44px] whitespace-nowrap rounded-lg border border-[#C7D7CC] bg-white px-5 py-2.5 text-sm font-medium text-[#112219] transition-colors hover:bg-[#F3F8F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146C43]"
          >
            Keep Sales
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] whitespace-nowrap rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
          >
            Yes, Clear All
          </button>
        </div>
      </div>
    </div>
  );
}
