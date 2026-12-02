import { AlertTriangle } from 'lucide-react';

export default function ConfirmDeleteModal({
  student,
  open,
  deleting = false,
  onConfirm,
  onCancel,
}) {
  if (!open || !student) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-rose-500/30">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/30">
            <AlertTriangle className="h-5 w-5 text-rose-400" />
          </div>
          <div>
            <h3 id="delete-modal-title" className="font-display text-lg font-semibold text-white">
              Delete Student Record?
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">
              You are about to permanently remove{' '}
              <span className="font-semibold text-white">{student.name}</span> (
              <span className="font-mono text-cyan-300">{student.rollNumber}</span>) from MongoDB.
              This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={onCancel} disabled={deleting} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Confirm Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
