import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Filter,
  AlertCircle,
} from 'lucide-react';
import { studentService } from '../../services/api';
import ConfirmDeleteModal from '../../components/students/ConfirmDeleteModal';
import StudentDetailModal from '../../components/students/StudentDetailModal';

export default function StudentsPage() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(8);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('enrolledAt');
  const [order, setOrder] = useState('desc');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentService.getAll({
        page,
        limit,
        search: search || undefined,
        status: statusFilter,
        sort,
        order,
      });
      setStudents(res.data || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, sort, order]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleToggleStatus = async (student) => {
    try {
      const res = await studentService.patch(student._id, {
        isActive: !student.isActive,
      });
      setStudents((prev) =>
        prev.map((item) => (item._id === student._id ? res.data : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update student status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentService.remove(deleteTarget._id);
      setDeleteTarget(null);
      if (students.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchStudents();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete student.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Students Directory</h1>
          <p className="text-sm text-slate-400">
            Search, filter, sort by marks, inspect, edit, and manage student records
          </p>
        </div>
        <Link to="/dashboard/add-student" className="btn-primary">
          <UserPlus className="h-4 w-4" />
          Add Student
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel rounded-2xl p-4 grid gap-3 md:grid-cols-12">
        <div className="md:col-span-5 relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, roll number, or email..."
            aria-label="Search students"
            className="input-field pl-10"
          />
        </div>

        <div className="md:col-span-3 relative">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            aria-label="Filter by status"
            className="input-field pl-10"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>

        <div className="md:col-span-3 relative">
          <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select
            value={`${sort}:${order}`}
            onChange={(e) => {
              const [s, o] = e.target.value.split(':');
              setPage(1);
              setSort(s);
              setOrder(o);
            }}
            aria-label="Sort students"
            className="input-field pl-10"
          >
            <option value="enrolledAt:desc">Newest Enrolled</option>
            <option value="marks:desc">Marks: High to Low</option>
            <option value="marks:asc">Marks: Low to High</option>
            <option value="name:asc">Name: A to Z</option>
            <option value="rollNumber:asc">Roll Number</option>
          </select>
        </div>

        <div className="md:col-span-1">
          <select
            value={limit}
            onChange={(e) => {
              setPage(1);
              setLimit(Number(e.target.value));
            }}
            aria-label="Rows per page"
            className="input-field px-2 text-center"
          >
            <option value={5}>5</option>
            <option value={8}>8</option>
            <option value={15}>15</option>
            <option value={25}>25</option>
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-slate-950/70 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Roll Number</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Marks</th>
                <th className="px-5 py-3.5">Enrolled</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-5 py-4">
                      <div className="h-6 rounded-lg bg-slate-800/50 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    No matching student records found.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student._id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-5 py-3.5 font-medium text-white whitespace-nowrap">
                      {student.name}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-cyan-300 whitespace-nowrap">
                      {student.rollNumber}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 whitespace-nowrap">
                      {student.email}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-white">
                          {Number(student.averageMarks || 0).toFixed(1)}%
                        </span>
                        <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
                          {student.marks?.length || 0} subj
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(student.enrolledAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(student)}
                        title="Click to toggle active status (PATCH)"
                        className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                          student.isActive
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                            : 'border-slate-600/40 bg-slate-700/30 text-slate-300 hover:bg-slate-700/50'
                        }`}
                      >
                        {student.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(student)}
                          aria-label={`View ${student.name}`}
                          className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/dashboard/students/${student._id}/edit`)}
                          aria-label={`Edit ${student.name}`}
                          className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:border-purple-400/40 hover:text-purple-300"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(student)}
                          aria-label={`Delete ${student.name}`}
                          className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-slate-950/40 px-5 py-3.5 text-xs text-slate-400">
          <div>
            Showing <span className="font-semibold text-white">{students.length}</span> of{' '}
            <span className="font-semibold text-white">{total}</span> students (Page {page} of{' '}
            {totalPages})
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <StudentDetailModal
        student={selectedStudent}
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        onEdit={(s) => {
          setSelectedStudent(null);
          navigate(`/dashboard/students/${s._id}/edit`);
        }}
      />

      <ConfirmDeleteModal
        student={deleteTarget}
        open={Boolean(deleteTarget)}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
