import { useEffect, useState } from 'react';
import { Sliders, Lock, Activity, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { healthService } from '../../services/api';

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const [reducedMotion, setReducedMotion] = useState(Boolean(user?.preferences?.reducedMotion));
  const [emailAlerts, setEmailAlerts] = useState(
    user?.preferences?.emailAlerts !== undefined ? Boolean(user.preferences.emailAlerts) : true
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [saving, setSaving] = useState(false);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    healthService
      .check()
      .then((res) => setHealth(res))
      .catch(() => setHealth({ status: 'UNREACHABLE', database: 'unknown' }));
  }, []);

  const handleSavePreferences = async () => {
    setSaving(true);
    setStatus({ type: 'idle', text: '' });
    try {
      await updateProfile({
        preferences: { reducedMotion, emailAlerts },
      });
      setStatus({ type: 'success', text: 'Preferences saved successfully.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Could not save preferences.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setStatus({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    setSaving(true);
    setStatus({ type: 'idle', text: '' });
    try {
      await updateProfile({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setStatus({ type: 'success', text: 'Password updated securely.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Password update failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Platform Settings</h1>
        <p className="text-sm text-slate-400">
          Accessibility controls, credential rotation, and live backend diagnostics
        </p>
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

      {/* Accessibility & Interface */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-white font-display font-semibold">
          <Sliders className="h-4 w-4 text-cyan-400" />
          Interface & Accessibility
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 p-4">
          <div>
            <div className="text-sm font-medium text-white">Reduced Motion Mode</div>
            <div className="text-xs text-slate-400">
              Minimizes 3D rotation and parallax transitions across StudentVerse
            </div>
          </div>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
            className="h-5 w-5 accent-cyan-400 cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 p-4">
          <div>
            <div className="text-sm font-medium text-white">Email Activity Alerts</div>
            <div className="text-xs text-slate-400">
              Receive notifications for new student enrollments and inquiries
            </div>
          </div>
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={(e) => setEmailAlerts(e.target.checked)}
            className="h-5 w-5 accent-cyan-400 cursor-pointer"
          />
        </div>

        <button type="button" onClick={handleSavePreferences} disabled={saving} className="btn-primary">
          Save Preferences
        </button>
      </div>

      {/* Password Update */}
      <form onSubmit={handlePasswordChange} className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-white font-display font-semibold">
          <Lock className="h-4 w-4 text-purple-400" />
          Security & Password
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="input-field"
            required
          />
          <input
            type="password"
            placeholder="New password (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input-field"
            required
          />
        </div>
        <button type="submit" disabled={saving} className="btn-secondary">
          Update Password
        </button>
      </form>

      {/* Live API Diagnostics */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center gap-2 text-white font-display font-semibold mb-4">
          <Activity className="h-4 w-4 text-emerald-400" />
          Backend Health Telemetry
        </div>
        <div className="grid gap-3 sm:grid-cols-3 font-mono text-xs">
          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
            <div className="text-slate-400">API Status</div>
            <div className="mt-1 text-emerald-300 font-semibold">{health?.status || 'Checking...'}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
            <div className="text-slate-400">MongoDB State</div>
            <div className="mt-1 text-cyan-300 font-semibold">{health?.database || 'Checking...'}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
            <div className="text-slate-400">JWT Expiry</div>
            <div className="mt-1 text-purple-300 font-semibold">7 Days</div>
          </div>
        </div>
      </div>
    </div>
  );
}
