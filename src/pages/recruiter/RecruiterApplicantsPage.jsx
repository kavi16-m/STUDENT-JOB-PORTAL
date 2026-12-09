import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Download, Sparkles, Video } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { resolveAssetUrl } from '../../services/api';

const STAGES = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function RecruiterApplicantsPage() {
  const { internshipId } = useParams();
  const [applications, setApplications] = useState([]);
  const [internship, setInternship] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [interviewModal, setInterviewModal] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    scheduledAt: '',
    mode: 'Video Call',
    meetingLink: 'https://meet.google.com/',
    notes: '',
  });

  const loadApplicants = async () => {
    setLoading(true);
    try {
      const endpoint = internshipId
        ? `/applications/internship/${internshipId}`
        : '/applications/recruiter/all';
      const { data } = await api.get(endpoint, { params: { status: statusFilter } });
      setApplications(data.applications || []);
      if (data.internship) setInternship(data.internship);
    } catch (_) {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplicants();
  }, [internshipId, statusFilter]);

  const updateStatus = async (applicationId, newStatus) => {
    try {
      await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
        note: `Updated by recruiter to ${newStatus}.`,
      });
      setApplications((prev) =>
        prev.map((a) => (a._id === applicationId ? { ...a, status: newStatus } : a))
      );
    } catch (_) {}
  };

  const submitInterview = async (e) => {
    e.preventDefault();
    if (!interviewModal) return;
    try {
      await api.patch(`/applications/${interviewModal._id}/interview`, interviewForm);
      setInterviewModal(null);
      await loadApplicants();
    } catch (_) {}
  };

  return (
    <DashboardLayout
      title={internship ? `Applicants: ${internship.title}` : 'All Candidate Applications'}
      subtitle="Review PDF resumes, skill match scores, shortlist, and schedule interviews"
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

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="font-bold text-slate-900 dark:text-white">No applicants in this filter</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {app.student?.name}
                    </h3>
                    <StatusBadge status={app.status} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 dark:bg-violet-950 px-2.5 py-0.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                      <Sparkles className="h-3 w-3" /> {app.matchScore}% Match
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {app.student?.email} &middot; {app.studentProfile?.college || 'College N/A'}{' '}
                    &middot; {app.studentProfile?.degree || ''}{' '}
                    {app.studentProfile?.cgpa ? `(CGPA: ${app.studentProfile.cgpa})` : ''}
                  </p>
                  {!internship && app.internship?.title && (
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      Applied for: {app.internship.title}
                    </p>
                  )}
                  {app.studentProfile?.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {app.studentProfile.skills.slice(0, 6).map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {app.coverLetter && (
                    <p className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5 text-xs text-slate-600 dark:text-slate-300">
                      &ldquo;{app.coverLetter}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={resolveAssetUrl(app.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" /> Resume PDF
                  </a>

                  <button
                    type="button"
                    onClick={() => setInterviewModal(app)}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <Video className="h-3.5 w-3.5 text-indigo-600" /> Schedule Interview
                  </button>

                  <select
                    value={app.status}
                    onChange={(e) => updateStatus(app._id, e.target.value)}
                    className="input-field w-40 py-2 text-xs font-bold"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Interview Modal */}
      {interviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-600" /> Schedule Interview
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Candidate: <strong>{interviewModal.student?.name}</strong>
            </p>
            <form onSubmit={submitInterview} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Date &amp; Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={interviewForm.scheduledAt}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Mode</label>
                <select
                  value={interviewForm.mode}
                  onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                  className="input-field"
                >
                  <option value="Video Call">Video Call</option>
                  <option value="Phone">Phone</option>
                  <option value="In-Person">In-Person</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Meeting Link</label>
                <input
                  type="url"
                  value={interviewForm.meetingLink}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, meetingLink: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Notes for Candidate</label>
                <textarea
                  rows={2}
                  value={interviewForm.notes}
                  onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInterviewModal(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Confirm &amp; Notify
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
