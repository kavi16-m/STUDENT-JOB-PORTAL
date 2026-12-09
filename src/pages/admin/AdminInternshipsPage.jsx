import { useEffect, useState } from 'react';
import { Clock, Edit3, PlusCircle, Trash2, X } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const EMPTY_FORM = {
  title: '',
  company: '',
  companyName: '',
  description: '',
  type: 'Internship',
  workMode: 'Hybrid',
  location: 'Bengaluru, India',
  stipendMin: 20000,
  stipendMax: 30000,
  duration: '6 Months',
  experienceLevel: 'Fresher',
  openings: 2,
  deadline: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
  skillsText: 'React, Node.js, MongoDB',
  status: 'active',
  isFeatured: true,
};

export default function AdminInternshipsPage() {
  const [internships, setInternships] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [intRes, compRes] = await Promise.all([
        api.get('/internships', { params: { status: 'all', limit: 50 } }),
        api.get('/companies'),
      ]);
      setInternships(intRes.data.internships || []);
      setCompanies(compRes.data.companies || []);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExpireCheck = async () => {
    try {
      const { data } = await api.post('/admin/internships/expire-check');
      setNotice(data.message);
      await loadData();
    } catch (_) {}
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, company: companies[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditingId(post._id);
    setForm({
      title: post.title,
      company: post.company?._id || '',
      companyName: '',
      description: post.description,
      type: post.type,
      workMode: post.workMode,
      location: post.location,
      stipendMin: post.stipend?.min || 0,
      stipendMax: post.stipend?.max || 0,
      duration: post.duration,
      experienceLevel: post.experienceLevel,
      openings: post.openings,
      deadline: new Date(post.deadline).toISOString().split('T')[0],
      skillsText: (post.skillsRequired || []).join(', '),
      status: post.status,
      isFeatured: Boolean(post.isFeatured),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      company: form.company || undefined,
      companyName: !form.company ? form.companyName : undefined,
      description: form.description,
      type: form.type,
      workMode: form.workMode,
      location: form.location,
      stipend: {
        min: Number(form.stipendMin || 0),
        max: Number(form.stipendMax || 0),
        currency: 'INR',
        period: 'month',
      },
      duration: form.duration,
      experienceLevel: form.experienceLevel,
      openings: Number(form.openings || 1),
      deadline: form.deadline,
      status: form.status,
      isFeatured: form.isFeatured,
      skillsRequired: form.skillsText
        .split(',')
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
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving internship.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this internship post permanently?')) return;
    try {
      await api.delete(`/internships/${id}`);
      setInternships((prev) => prev.filter((p) => p._id !== id));
    } catch (_) {}
  };

  return (
    <DashboardLayout
      title="Manage All Internships"
      subtitle="Post, edit, feature, expire, or delete internship listings across companies"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExpireCheck} className="btn-secondary py-2 px-3 text-xs">
            <Clock className="h-4 w-4" /> <span className="hidden sm:inline">Expire Past Deadlines</span><span className="sm:hidden">Expire</span>
          </button>
          <button type="button" onClick={openCreate} className="btn-primary py-2 px-3 text-xs">
            <PlusCircle className="h-4 w-4" /> <span className="hidden sm:inline">Post Opportunity</span><span className="sm:hidden">Post</span>
          </button>
        </div>
      }
    >
      {notice && (
        <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-950/60 px-4 py-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          {notice}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-card">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
              <th className="p-4">Role &amp; Company</th>
              <th className="p-4">Type</th>
              <th className="p-4">Deadline</th>
              <th className="p-4">Applicants</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  Loading internships...
                </td>
              </tr>
            ) : (
              internships.map((post) => (
                <tr key={post._id}>
                  <td className="p-4">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {post.title}{' '}
                      {post.isFeatured && (
                        <span className="ml-1 rounded bg-amber-100 dark:bg-amber-950 px-1.5 py-0.5 text-[10px] text-amber-700 dark:text-amber-300">
                          Featured
                        </span>
                      )}
                    </p>
                    <p className="text-slate-500">
                      {post.company?.name} &middot; {post.location}
                    </p>
                  </td>
                  <td className="p-4">{post.type}</td>
                  <td className="p-4">{new Date(post.deadline).toLocaleDateString()}</td>
                  <td className="p-4 font-bold">{post.applicantsCount}</td>
                  <td className="p-4">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(post)}
                      className="btn-secondary py-1.5 px-2.5 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(post._id)}
                      className="inline-flex items-center rounded-xl border border-rose-200 dark:border-rose-800 p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingId ? 'Edit Opportunity' : 'Post New Opportunity (Admin)'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                />
              </div>

              {!editingId && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold">Select Company</label>
                    <select
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className="input-field"
                    >
                      <option value="">-- Or Enter New Company --</option>
                      {companies.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {!form.company && (
                    <div>
                      <label className="mb-1 block text-xs font-bold">New Company Name *</label>
                      <input
                        type="text"
                        required
                        value={form.companyName}
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  )}
                </div>
              )}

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
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Location *</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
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

              <div>
                <label className="mb-1 block text-xs font-bold">Skills (comma-separated)</label>
                <input
                  type="text"
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Description *</label>
                <textarea
                  rows={3}
                  required
                  minLength={20}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                Feature on Landing Page
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save Changes' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
