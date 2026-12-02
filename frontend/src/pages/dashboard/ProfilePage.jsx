import { useState } from 'react';
import { UserCircle, Building2, Mail, Shield, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || 'Computer Science & Engineering');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: 'idle', text: '' });
    try {
      await updateProfile({ name: name.trim(), department: department.trim() });
      setStatus({ type: 'success', text: 'Profile updated in MongoDB successfully.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Administrator Profile</h1>
        <p className="text-sm text-slate-400">Manage your authenticated identity and academic unit</p>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-white/10 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/30 to-purple-600/30 border border-cyan-400/30">
            <UserCircle className="h-9 w-9 text-cyan-300" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-white">{user?.name}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-cyan-400" />
                {user?.email}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-0.5 text-purple-200 uppercase font-mono">
                <Shield className="h-3 w-3" />
                {user?.role || 'admin'}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-xs font-medium text-slate-300">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="profile-dept" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Building2 className="h-3.5 w-3.5 text-cyan-400" />
              Department / Lab
            </label>
            <input
              id="profile-dept"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="input-field"
            />
          </div>

          {status.type !== 'idle' && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
                status.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-400" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
