import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import StudentForm from '../../components/students/StudentForm';
import { studentService } from '../../services/api';

export default function AddStudentPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      await studentService.create(payload);
      navigate('/dashboard/students');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/dashboard/students"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Students
          </Link>
          <h1 className="font-display text-2xl font-bold text-white">Add New Student</h1>
          <p className="text-sm text-slate-400">
            Create a validated student record in MongoDB via POST /api/students
          </p>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <StudentForm
          onSubmit={handleCreate}
          submitLabel="Create Student"
          submitting={submitting}
          onCancel={() => navigate('/dashboard/students')}
        />
      </div>
    </div>
  );
}
