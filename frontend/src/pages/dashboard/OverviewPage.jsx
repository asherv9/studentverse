import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Award,
  Clock,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { studentService } from '../../services/api';

const PIE_COLORS = ['#22d3ee', '#64748b'];

export default function OverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentService.getStats();
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load dashboard analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-panel h-28 rounded-2xl animate-pulse bg-slate-900/40" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-panel h-80 rounded-2xl animate-pulse bg-slate-900/40" />
          <div className="glass-panel h-80 rounded-2xl animate-pulse bg-slate-900/40" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
        <h3 className="mt-3 font-display text-lg font-semibold text-white">
          Could Not Fetch Live Statistics
        </h3>
        <p className="mt-1 text-sm text-slate-400">{error}</p>
        <button type="button" onClick={loadStats} className="btn-primary mt-5">
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Students',
      value: stats?.totalStudents ?? 0,
      sub: `${stats?.inactiveStudents ?? 0} inactive`,
      icon: Users,
      accent: 'text-cyan-300',
    },
    {
      label: 'Active Students',
      value: stats?.activeStudents ?? 0,
      sub:
        stats?.totalStudents > 0
          ? `${Math.round(((stats.activeStudents || 0) / stats.totalStudents) * 100)}% of cohort`
          : '0% of cohort',
      icon: UserCheck,
      accent: 'text-emerald-300',
    },
    {
      label: 'Average Marks',
      value: `${Number(stats?.averageMarks || 0).toFixed(1)}%`,
      sub: `Peak ${Number(stats?.highestMarks || 0).toFixed(1)}%`,
      icon: Award,
      accent: 'text-purple-300',
    },
    {
      label: 'Recent Registrations',
      value: stats?.recentRegistrations ?? 0,
      sub: 'Enrolled in last 30 days',
      icon: Clock,
      accent: 'text-blue-300',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Overview</h1>
          <p className="text-sm text-slate-400">
            Live metrics aggregated directly from MongoDB student collections
          </p>
        </div>
        <button type="button" onClick={loadStats} className="btn-secondary py-2 px-4 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Data
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{card.label}</span>
              <card.icon className={`h-4 w-4 ${card.accent}`} />
            </div>
            <div className={`mt-3 font-display text-3xl font-bold ${card.accent}`}>
              {card.value}
            </div>
            <div className="mt-1 text-xs text-slate-400">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Student Distribution Chart */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Student Distribution
              </h2>
              <p className="text-xs text-slate-400">Active vs Inactive enrollment status</p>
            </div>
          </div>

          {stats?.totalStudents === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No student data yet. Add your first student to visualize distribution.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.statusDistribution || []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {(stats?.statusDistribution || []).map((_entry, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-2 flex items-center justify-center gap-6 text-xs">
            <span className="flex items-center gap-2 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
              Active ({stats?.activeStudents ?? 0})
            </span>
            <span className="flex items-center gap-2 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
              Inactive ({stats?.inactiveStudents ?? 0})
            </span>
          </div>
        </div>

        {/* Performance Chart */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Subject Performance
              </h2>
              <p className="text-xs text-slate-400">Mean score across evaluated subjects</p>
            </div>
            <Link
              to="/dashboard/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
            >
              Deep Analytics
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!stats?.subjectPerformance?.length ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No subject marks recorded yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.subjectPerformance}>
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
                  <Bar dataKey="averageScore" name="Avg Score" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Grade Trend + Recent Student Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 glass-panel rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Enrollment Trajectory</h2>
          <p className="text-xs text-slate-400 mb-4">Monthly student intake & average marks</p>

          {!stats?.enrollmentTrend?.length ? (
            <div className="flex h-56 items-center justify-center text-sm text-slate-400">
              No enrollment trend data available.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.enrollmentTrend}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="period" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="averageMarks"
                    name="Cohort Avg %"
                    stroke="#a855f7"
                    fillOpacity={1}
                    fill="url(#scoreGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 glass-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Recent Student Activity
              </h2>
              <p className="text-xs text-slate-400">Latest created or updated student records</p>
            </div>
            <Link
              to="/dashboard/students"
              className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
            >
              View All
            </Link>
          </div>

          {!stats?.recentActivity?.length ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No recent activity found.{' '}
              <Link to="/dashboard/add-student" className="text-cyan-300 underline">
                Add a student
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentActivity.map((student) => (
                <div
                  key={student._id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-white">{student.name}</div>
                    <div className="text-xs text-slate-400 font-mono">
                      {student.rollNumber} • {student.marks?.length || 0} subjects
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <div className="font-mono text-sm font-semibold text-cyan-300">
                      {Number(student.averageMarks || 0).toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(student.updatedAt || student.enrolledAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
