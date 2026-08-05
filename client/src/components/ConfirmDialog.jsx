import { Modal } from './Modal.jsx';
import { Spinner } from './Spinner.jsx';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  busy = false,
}) {
  return (
    <Modal open={open} onClose={busy ? undefined : onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed text-muted">{message}</p>

      <div className="mt-8 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-[var(--field-bg)] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60"
        >
          {busy && <Spinner className="h-4 w-4" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
