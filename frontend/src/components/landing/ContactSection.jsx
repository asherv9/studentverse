import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle2, AlertCircle, Mail, User, MessageSquare } from 'lucide-react';
import { contactService } from '../../services/api';

export default function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (status.type !== 'idle') setStatus({ type: 'idle', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setStatus({ type: 'error', text: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setStatus({ type: 'error', text: 'Please provide a valid email address.' });
      return;
    }
    if (form.message.trim().length < 10) {
      setStatus({ type: 'error', text: 'Message must be at least 10 characters long.' });
      return;
    }

    setSubmitting(true);
    setStatus({ type: 'idle', text: '' });
    try {
      const res = await contactService.submit({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      });
      setStatus({
        type: 'success',
        text: res.message || 'Message saved to MongoDB successfully!',
      });
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        text:
          err.response?.data?.message ||
          'Could not submit message right now. Please verify the backend server is running.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="glass-panel rounded-3xl p-8 sm:p-12 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />

          <div className="relative grid gap-10 lg:grid-cols-5">
            <div className="lg:col-span-2 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                  Full-Stack Live Endpoint
                </span>
                <h2 className="mt-4 font-display text-3xl font-bold text-white">
                  Connect With <span className="neon-text">StudentVerse</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  Have questions about deployment, institutional onboarding, or API architecture?
                  Every submission routes directly from React through Express and Mongoose into
                  MongoDB.
                </p>
              </div>

              <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-xs text-slate-300 font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">POST Endpoint</span>
                  <span className="text-cyan-300">/api/contact</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Validation</span>
                  <span className="text-purple-300">express-validator</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Persistence</span>
                  <span className="text-emerald-300">MongoDB Atlas</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5" noValidate>
              <div>
                <label htmlFor="contact-name" className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300">
                  <User className="h-3.5 w-3.5 text-cyan-400" />
                  Full Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Dr. Evelyn Carter"
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300">
                  <Mail className="h-3.5 w-3.5 text-cyan-400" />
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="evelyn.carter@university.edu"
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-300">
                  <MessageSquare className="h-3.5 w-3.5 text-cyan-400" />
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell us about your academic cohort or ask about StudentVerse..."
                  required
                  className="input-field resize-none"
                />
              </div>

              {status.type !== 'idle' && (
                <div
                  role="alert"
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                    status.type === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Transmitting to MongoDB...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
