import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { resolveAssetUrl } from '../../services/api';

const STAGES = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/all', {
        params: { status: statusFilter, limit: 50 },
      });
      setApplications(data.applications || []);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [statusFilter]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.patch(`/applications/${id}/status`, {
        status,
        note: `Updated by admin to ${status}.`,
      });
      setApplications((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
    } catch (_) {}
  };

  const downloadCsvReport = async () => {
    try {
      const response = await api.get('/admin/reports', {
        params: { format: 'csv', status: statusFilter },
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `campusconnect-applications-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (_) {
      alert('Could not download CSV report.');
    }
  };

  return (
    <DashboardLayout
      title="All Applications & Reports"
      subtitle="Review student resumes, update application status, and export CSV reports"
      actions={
        <button type="button" onClick={downloadCsvReport} className="btn-primary py-2 text-xs">
          <FileSpreadsheet className="h-4 w-4" /> Export CSV Report
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {['all', ...STAGES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize ${
              statusFilter === st
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-card">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
              <th className="p-4">Student</th>
              <th className="p-4">Opportunity</th>
              <th className="p-4">Match</th>
              <th className="p-4">Resume</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Update Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  Loading applications...
                </td>
              </tr>
            ) : applications.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  No applications found.
                </td>
              </tr>
            ) : (
              applications.map((app) => (
                <tr key={app._id}>
                  <td className="p-4">
                    <p className="font-bold text-slate-900 dark:text-white">{app.student?.name}</p>
                    <p className="text-slate-500">{app.student?.email}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {app.internship?.title}
                    </p>
                    <p className="text-slate-500">{app.internship?.company?.name}</p>
                  </td>
                  <td className="p-4 font-bold text-violet-600">{app.matchScore}%</td>
                  <td className="p-4">
                    <a
                      href={resolveAssetUrl(app.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" /> <Download className="h-3 w-3" /> PDF
                    </a>
                  </td>
                  <td className="p-4">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="p-4 text-right">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                      className="input-field w-36 py-1.5 text-xs font-bold"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
