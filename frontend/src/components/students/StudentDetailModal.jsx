import { X, Mail, Hash, Calendar, Award, CheckCircle2, XCircle } from 'lucide-react';

export default function StudentDetailModal({ student, open, onClose, onEdit }) {
  if (!open || !student) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-panel w-full max-w-xl rounded-3xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center gap-3 pr-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/25 to-purple-600/25 border border-cyan-400/30 font-display text-lg font-bold text-cyan-300">
            {student.name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-white">{student.name}</h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 font-mono text-xs text-cyan-300">
                <Hash className="h-3 w-3" />
                {student.rollNumber}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  student.isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-700/40 text-slate-300 border border-white/10'
                }`}
              >
                {student.isActive ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> Active
                  </>
                ) : (
                  <>
                    <XCircle className="h-3 w-3" /> Inactive
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Mail className="h-3.5 w-3.5 text-cyan-400" />
              Email
            </div>
            <div className="mt-1 truncate text-xs font-medium text-slate-200">{student.email}</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-purple-400" />
              Enrolled
            </div>
            <div className="mt-1 text-xs font-medium text-slate-200">
              {new Date(student.enrolledAt).toLocaleDateString()}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Award className="h-3.5 w-3.5 text-emerald-400" />
              Average Score
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-cyan-300">
              {Number(student.averageMarks || 0).toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Subject Breakdown
          </h4>
          <div className="space-y-2.5">
            {(student.marks || []).map((m, idx) => (
              <div key={idx} className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-200">{m.subject}</span>
                  <span className="font-mono font-semibold text-cyan-300">{m.score} / 100</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500"
                    style={{ width: `${Math.min(Math.max(m.score, 0), 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          {onEdit && (
            <button type="button" onClick={() => onEdit(student)} className="btn-primary">
              Edit Student
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
