import { useState } from 'react';
import { Plus, Trash2, Save, AlertCircle } from 'lucide-react';

const DEFAULT_MARKS = [
  { subject: 'Algorithms', score: '' },
  { subject: 'Database Systems', score: '' },
  { subject: 'Web Architecture', score: '' },
];

export default function StudentForm({
  initialData = null,
  onSubmit,
  submitLabel = 'Save Student',
  submitting = false,
  onCancel,
}) {
  const [name, setName] = useState(initialData?.name || '');
  const [rollNumber, setRollNumber] = useState(initialData?.rollNumber || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [enrolledAt, setEnrolledAt] = useState(() => {
    const raw = initialData?.enrolledAt ? new Date(initialData.enrolledAt) : new Date();
    return Number.isNaN(raw.getTime()) ? new Date().toISOString().slice(0, 10) : raw.toISOString().slice(0, 10);
  });
  const [isActive, setIsActive] = useState(
    initialData?.isActive !== undefined ? Boolean(initialData.isActive) : true
  );
  const [marks, setMarks] = useState(() =>
    Array.isArray(initialData?.marks) && initialData.marks.length > 0
      ? initialData.marks.map((m) => ({ subject: m.subject, score: String(m.score) }))
      : DEFAULT_MARKS
  );
  const [error, setError] = useState('');

  const addSubjectRow = () => {
    setMarks((prev) => [...prev, { subject: '', score: '' }]);
  };

  const removeSubjectRow = (idx) => {
    if (marks.length <= 1) return;
    setMarks((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMark = (idx, key, value) => {
    setMarks((prev) => prev.map((row, i) => (i === idx ? { ...row, [key]: value } : row)));
  };

  const validScores = marks
    .map((m) => Number(m.score))
    .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 100);
  const previewAvg =
    validScores.length > 0
      ? (validScores.reduce((a, b) => a + b, 0) / validScores.length).toFixed(1)
      : '0.0';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Student name must be at least 2 characters.');
      return;
    }
    if (rollNumber.trim().length < 2) {
      setError('Roll number is required.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please provide a valid student email address.');
      return;
    }

    const cleanedMarks = marks.map((m) => ({
      subject: m.subject.trim(),
      score: Number(m.score),
    }));

    if (cleanedMarks.some((m) => !m.subject)) {
      setError('Every subject row must have a subject name.');
      return;
    }
    if (cleanedMarks.some((m) => Number.isNaN(m.score) || m.score < 0 || m.score > 100)) {
      setError('Every score must be a number between 0 and 100.');
      return;
    }

    try {
      await onSubmit({
        name: name.trim(),
        rollNumber: rollNumber.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
        marks: cleanedMarks,
        enrolledAt: new Date(enrolledAt).toISOString(),
        isActive,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save student record.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="student-name" className="mb-1.5 block text-xs font-medium text-slate-300">
            Full Name *
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Aarav Sharma"
            className="input-field"
            required
          />
        </div>

        <div>
          <label htmlFor="student-roll" className="mb-1.5 block text-xs font-medium text-slate-300">
            Roll Number *
          </label>
          <input
            id="student-roll"
            type="text"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
            placeholder="SV2026015"
            className="input-field font-mono uppercase"
            required
          />
        </div>

        <div>
          <label htmlFor="student-email" className="mb-1.5 block text-xs font-medium text-slate-300">
            Email Address *
          </label>
          <input
            id="student-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aarav.sharma@studentverse.edu"
            className="input-field"
            required
          />
        </div>

        <div>
          <label htmlFor="student-date" className="mb-1.5 block text-xs font-medium text-slate-300">
            Enrollment Date
          </label>
          <input
            id="student-date"
            type="date"
            value={enrolledAt}
            onChange={(e) => setEnrolledAt(e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      {/* Active Status */}
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
        <div>
          <div className="text-sm font-medium text-white">Enrollment Status</div>
          <div className="text-xs text-slate-400">
            Active students are included in active cohort telemetry
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isActive}
          onClick={() => setIsActive((prev) => !prev)}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
            isActive ? 'bg-cyan-500' : 'bg-slate-700'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
              isActive ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Subject Marks */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">Subject Marks *</h3>
            <p className="text-xs text-slate-400">
              Live Average Preview:{' '}
              <span className="font-mono font-semibold text-cyan-300">{previewAvg}%</span>
            </p>
          </div>
          <button type="button" onClick={addSubjectRow} className="btn-secondary py-1.5 px-3 text-xs">
            <Plus className="h-3.5 w-3.5" />
            Add Subject
          </button>
        </div>

        <div className="space-y-2.5">
          {marks.map((row, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Subject name (e.g. Algorithms)"
                value={row.subject}
                onChange={(e) => updateMark(idx, 'subject', e.target.value)}
                className="input-field flex-1"
                required
              />
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                placeholder="Score"
                value={row.score}
                onChange={(e) => updateMark(idx, 'score', e.target.value)}
                className="input-field w-28 font-mono"
                required
              />
              <button
                type="button"
                onClick={() => removeSubjectRow(idx)}
                disabled={marks.length <= 1}
                aria-label="Remove subject"
                className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitting} className="btn-primary px-6">
          {submitting ? (
            <>
              <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
