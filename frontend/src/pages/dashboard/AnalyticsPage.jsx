import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';
import { Trophy, RefreshCw, AlertCircle } from 'lucide-react';
import { studentService } from '../../services/api';

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentService.getStats();
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return <div className="glass-panel h-96 rounded-2xl animate-pulse" />;
  }

  if (error) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
        <p className="mt-2 text-sm text-slate-300">{error}</p>
        <button type="button" onClick={loadAnalytics} className="btn-primary mt-4">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Academic Analytics</h1>
          <p className="text-sm text-slate-400">
            Grade distribution brackets, subject benchmarks, and top cohort performers
          </p>
        </div>
        <button type="button" onClick={loadAnalytics} className="btn-secondary py-2 px-4 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Grade Distribution</h2>
          <p className="text-xs text-slate-400 mb-4">Students grouped by average score band</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.gradeDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="count" name="Students" fill="#a855f7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">
            Subject High / Avg / Low
          </h2>
          <p className="text-xs text-slate-400 mb-4">Comparative score spread across subjects</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.subjectPerformance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Line type="monotone" dataKey="maxScore" name="Highest" stroke="#22d3ee" strokeWidth={2} />
                <Line type="monotone" dataKey="averageScore" name="Average" stroke="#a855f7" strokeWidth={2} />
                <Line type="monotone" dataKey="minScore" name="Lowest" stroke="#f43f5e" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-base font-semibold text-white">Top Performers</h2>
        </div>

        {!stats?.topPerformers?.length ? (
          <p className="text-sm text-slate-400">No students available yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {stats.topPerformers.map((s, idx) => (
              <div
                key={s._id}
                className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-cyan-400">#{idx + 1}</div>
                  <div className="mt-1 font-semibold text-white truncate">{s.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">{s.rollNumber}</div>
                </div>
                <div className="mt-4 font-display text-2xl font-bold neon-text">
                  {Number(s.averageMarks || 0).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
