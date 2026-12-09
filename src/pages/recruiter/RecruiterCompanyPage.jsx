import { useEffect, useState } from 'react';
import { Building2, Save } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function RecruiterCompanyPage() {
  const { refreshAuth } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    name: '',
    designation: '',
    department: '',
    phone: '',
    bio: '',
    company: {
      name: '',
      website: '',
      industry: 'Technology',
      size: '51-200',
      location: '',
      foundedYear: '',
      description: '',
    },
  });

  useEffect(() => {
    api
      .get('/recruiters/profile')
      .then(({ data }) => {
        const p = data.profile || {};
        const c = p.company || {};
        setForm({
          name: data.user?.name || '',
          designation: p.designation || '',
          department: p.department || '',
          phone: p.phone || '',
          bio: p.bio || '',
          company: {
            name: c.name || '',
            website: c.website || '',
            industry: c.industry || 'Technology',
            size: c.size || '51-200',
            location: c.location || '',
            foundedYear: c.foundedYear || '',
            description: c.description || '',
          },
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put('/recruiters/profile', form);
      await refreshAuth();
      setMsg({ type: 'success', text: 'Recruiter & Company profile saved to MongoDB!' });
    } catch (err) {
      setMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Company & Recruiter Profile"
      subtitle="Manage your organization details visible to student applicants"
    >
      {loading ? (
        <div className="h-80 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {msg.text && (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                msg.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {msg.text}
            </div>
          )}

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-indigo-600" /> Company Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.company.name}
                  onChange={(e) =>
                    setForm({ ...form, company: { ...form.company, name: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Industry
                </label>
                <input
                  type="text"
                  value={form.company.industry}
                  onChange={(e) =>
                    setForm({ ...form, company: { ...form.company, industry: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Headquarters / Location
                </label>
                <input
                  type="text"
                  value={form.company.location}
                  onChange={(e) =>
                    setForm({ ...form, company: { ...form.company, location: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Company Size
                </label>
                <select
                  value={form.company.size}
                  onChange={(e) =>
                    setForm({ ...form, company: { ...form.company, size: e.target.value } })
                  }
                  className="input-field"
                >
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-1000">201-1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Website URL
                </label>
                <input
                  type="url"
                  value={form.company.website}
                  onChange={(e) =>
                    setForm({ ...form, company: { ...form.company, website: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Founded Year
                </label>
                <input
                  type="number"
                  value={form.company.foundedYear}
                  onChange={(e) =>
                    setForm({ ...form, company: { ...form.company, foundedYear: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                About Company
              </label>
              <textarea
                rows={3}
                value={form.company.description}
                onChange={(e) =>
                  setForm({ ...form, company: { ...form.company, description: e.target.value } })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Recruiter Contact Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Designation
                </label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Department
                </label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Phone
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Company Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
