import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Edit3, PlusCircle, Trash2, Users, X } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const EMPTY_FORM = {
  title: '',
  description: '',
  type: 'Internship',
  workMode: 'Hybrid',
  location: '',
  stipendMin: 15000,
  stipendMax: 25000,
  stipendPeriod: 'month',
  duration: '6 Months',
  experienceLevel: 'Fresher',
  openings: 2,
  deadline: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
  skillsText: 'React, Node.js, MongoDB',
  responsibilitiesText: '',
  requirementsText: '',
  status: 'active',
};

export default function RecruiterInternshipsPage() {
  const [searchParams] = useSearchParams();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === '1');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadPosts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/internships/my/posted');
      setInternships(data.internships || []);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditingId(post._id);
    setForm({
      title: post.title,
      description: post.description,
      type: post.type,
      workMode: post.workMode,
      location: post.location,
      stipendMin: post.stipend?.min || 0,
      stipendMax: post.stipend?.max || 0,
      stipendPeriod: post.stipend?.period || 'month',
      duration: post.duration,
      experienceLevel: post.experienceLevel,
      openings: post.openings,
      deadline: new Date(post.deadline).toISOString().split('T')[0],
      skillsText: (post.skillsRequired || []).join(', '),
      responsibilitiesText: (post.responsibilities || []).join('\n'),
      requirementsText: (post.requirements || []).join('\n'),
      status: post.status,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      title: form.title,
      description: form.description,
      type: form.type,
      workMode: form.workMode,
      location: form.location,
      stipend: {
        min: Number(form.stipendMin || 0),
        max: Number(form.stipendMax || 0),
        currency: 'INR',
        period: form.stipendPeriod,
      },
      duration: form.duration,
      experienceLevel: form.experienceLevel,
      openings: Number(form.openings || 1),
      deadline: form.deadline,
      status: form.status,
      skillsRequired: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      responsibilities: form.responsibilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: form.requirementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await api.put(`/internships/${editingId}`, payload);
      } else {
        await api.post('/internships', payload);
      }
      setModalOpen(false);
      await loadPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save opportunity.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this opportunity and its applications?')) return;
    try {
      await api.delete(`/internships/${id}`);
      setInternships((prev) => prev.filter((p) => p._id !== id));
    } catch (_) {}
  };

  return (
    <DashboardLayout
      title="Manage Job & Internship Posts"
      subtitle="Create, edit, and monitor your company opportunities"
      actions={
        <button type="button" onClick={openCreate} className="btn-primary py-2 text-xs">
          <PlusCircle className="h-4 w-4" /> New Opportunity
        </button>
      }
    >
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      ) : internships.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="font-bold text-slate-900 dark:text-white">No job posts published yet</p>
          <button type="button" onClick={openCreate} className="btn-primary mt-4">
            <PlusCircle className="h-4 w-4" /> Post Your First Opportunity
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {internships.map((post) => (
            <div
              key={post._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={post.status} />
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {post.type} &middot; {post.workMode}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white">
                  {post.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {post.location} &middot; Deadline:{' '}
                  {new Date(post.deadline).toLocaleDateString()} &middot;{' '}
                  <strong>{post.applicantsCount}</strong> applicants
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/recruiter/internships/${post._id}/applicants`}
                  className="btn-primary py-2 px-3 text-xs"
                >
                  <Users className="h-3.5 w-3.5" /> Applicants ({post.applicantsCount})
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post._id)}
                  className="rounded-xl border border-rose-200 dark:border-rose-800 p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingId ? 'Edit Opportunity' : 'Post New Opportunity'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 p-3 text-xs font-semibold text-rose-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold">Role Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Full-Stack MERN Developer Intern"
                  className="input-field"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="input-field"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Work Mode</label>
                  <select
                    value={form.workMode}
                    onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                    className="input-field"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Location *</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Bengaluru / Remote"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold">Min Stipend (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stipendMin}
                    onChange={(e) => setForm({ ...form, stipendMin: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Max Stipend (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stipendMax}
                    onChange={(e) => setForm({ ...form, stipendMax: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Duration</label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Deadline *</label>
                  <input
                    type="date"
                    required
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Experience Level</label>
                  <select
                    value={form.experienceLevel}
                    onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                    className="input-field"
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="0-1 Years">0-1 Years</option>
                    <option value="1-2 Years">1-2 Years</option>
                    <option value="2+ Years">2+ Years</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Openings</label>
                  <input
                    type="number"
                    min="1"
                    value={form.openings}
                    onChange={(e) => setForm({ ...form, openings: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Role Description *</label>
                <textarea
                  rows={4}
                  required
                  minLength={20}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Responsibilities (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.responsibilitiesText}
                    onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Requirements (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.requirementsText}
                    onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Update Post' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
