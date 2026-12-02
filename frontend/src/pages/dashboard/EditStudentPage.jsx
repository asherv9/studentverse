import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import StudentForm from '../../components/students/StudentForm';
import { studentService } from '../../services/api';

export default function EditStudentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadStudent = async () => {
      try {
        const res = await studentService.getById(id);
        if (active) setStudent(res.data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load student record.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStudent();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await studentService.replace(id, payload);
      navigate('/dashboard/students');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto glass-panel rounded-3xl p-8 animate-pulse h-96" />
    );
  }

  if (error || !student) {
    return (
      <div className="max-w-2xl mx-auto glass-panel rounded-3xl p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
        <p className="mt-3 text-sm text-slate-300">{error || 'Student not found.'}</p>
        <Link to="/dashboard/students" className="btn-secondary mt-5">
          Return to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link
          to="/dashboard/students"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Students
        </Link>
        <h1 className="font-display text-2xl font-bold text-white">Edit Student</h1>
        <p className="text-sm text-slate-400">
          Updating <span className="font-mono text-cyan-300">{student.rollNumber}</span> via PUT
          /api/students/{id}
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <StudentForm
          initialData={student}
          onSubmit={handleUpdate}
          submitLabel="Save Changes"
          submitting={submitting}
          onCancel={() => navigate('/dashboard/students')}
        />
      </div>
    </div>
  );
}
