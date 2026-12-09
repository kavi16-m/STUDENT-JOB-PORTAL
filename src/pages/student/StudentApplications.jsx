import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, FileText, Video } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ApplicationTimeline from '../../components/ApplicationTimeline';
import api, { resolveAssetUrl } from '../../services/api';

const STATUS_FILTERS = [
  'all',
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/applications/my', { params: { status: statusFilter } })
      .then(({ data }) => setApplications(data.applications || []))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <DashboardLayout
      title="My Applications & Tracking"
      subtitle="Live pipeline progress from submission to selection"
      actions={
        <Link to="/internships" className="btn-primary py-2 text-xs">
          Find More Roles
        </Link>
      }
    >
      {/* Status Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition ${
              statusFilter === st
                ? 'bg-indigo-600 text-white shadow'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="font-bold text-slate-900 dark:text-white">No applications found</p>
          <p className="mt-1 text-xs text-slate-500">
            Start applying to internships to track your progress here.
          </p>
          <Link to="/internships" className="btn-primary mt-4">
            Browse Opportunities
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={app.status} />
                    <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                      {app.matchScore}% Skill Match
                    </span>
                  </div>
                  <Link
                    to={`/internships/${app.internship?._id}`}
                    className="mt-1.5 block text-lg font-extrabold text-slate-900 dark:text-white hover:text-indigo-600"
                  >
                    {app.internship?.title || 'Opportunity'}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {app.internship?.company?.name} &middot; {app.internship?.location} &middot;
                    Applied on {new Date(app.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={resolveAssetUrl(app.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <FileText className="h-3.5 w-3.5" /> Resume PDF
                  </a>
                </div>
              </div>

              {/* Visual Timeline */}
              <div className="mt-4">
                <ApplicationTimeline
                  currentStatus={app.status}
                  statusHistory={app.statusHistory}
                />
              </div>

              {/* Scheduled Interview Card if available */}
              {app.interviewDetails?.scheduledAt && (
                <div className="mt-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                        <Video className="h-4 w-4" /> Interview Scheduled ({app.interviewDetails.mode})
                      </p>
                      <p className="text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(app.interviewDetails.scheduledAt).toLocaleString()}
                      </p>
                      {app.interviewDetails.notes && (
                        <p className="text-slate-600 dark:text-slate-300">
                          Notes: {app.interviewDetails.notes}
                        </p>
                      )}
                    </div>
                    {app.interviewDetails.meetingLink && (
                      <a
                        href={app.interviewDetails.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary py-2 px-3 text-xs"
                      >
                        Join Interview <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
