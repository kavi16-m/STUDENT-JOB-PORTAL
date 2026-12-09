import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Briefcase, Building2, CheckCircle2, PlusCircle, Users } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

export default function RecruiterDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/recruiters/dashboard')
      .then(({ data: res }) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};

  return (
    <DashboardLayout
      title="Recruiter Dashboard"
      subtitle={
        data?.profile?.company?.name
          ? `Hiring Workspace — ${data.profile.company.name}`
          : 'Set up your company profile and manage your recruitment pipeline'
      }
      actions={
        <Link to="/recruiter/internships?new=1" className="btn-primary py-2 text-xs">
          <PlusCircle className="h-4 w-4" /> Post Opportunity
        </Link>
      }
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {!data?.profile?.company && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-amber-600 shrink-0" />
                <p className="font-semibold text-amber-900 dark:text-amber-200">
                  Complete your Company Profile to start publishing internship posts.
                </p>
              </div>
              <Link to="/recruiter/company" className="btn-primary py-2 text-xs shrink-0">
                Setup Company
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard
              title="Active Job Posts"
              value={stats.activePosts ?? 0}
              subtitle={`${stats.totalPosts ?? 0} total posts`}
              icon={Briefcase}
              accent="indigo"
              delay={0}
            />
            <StatCard
              title="Total Applicants"
              value={stats.totalApplicants ?? 0}
              subtitle="Across your postings"
              icon={Users}
              accent="cyan"
              delay={0.05}
            />
            <StatCard
              title="Shortlisted / Interview"
              value={stats.shortlistedCount ?? 0}
              subtitle="Progressed candidates"
              icon={CheckCircle2}
              accent="amber"
              delay={0.1}
            />
            <StatCard
              title="Selected Candidates"
              value={stats.selectedCount ?? 0}
              subtitle="Offers extended"
              icon={CheckCircle2}
              accent="emerald"
              delay={0.15}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Funnel Chart */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recruitment Funnel Analytics
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Live candidate distribution across pipeline stages
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.funnelChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                    <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Candidates" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Applicants */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Applicants
                </h3>
                <Link
                  to="/recruiter/applicants"
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Manage all →
                </Link>
              </div>
              <div className="space-y-3">
                {(data?.recentApplications || []).map((app) => (
                  <div
                    key={app._id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {app.student?.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {app.internship?.title} &middot; {app.matchScore}% match
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
                {(!data?.recentApplications || data.recentApplications.length === 0) && (
                  <p className="text-xs text-slate-500">No applications received yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Posted Opportunities */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Your Recent Job Posts
              </h3>
              <Link
                to="/recruiter/internships"
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Manage Posts →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 pr-4">Role Title</th>
                    <th className="py-2.5 pr-4">Type</th>
                    <th className="py-2.5 pr-4">Applicants</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(data?.internships || []).map((post) => (
                    <tr key={post._id}>
                      <td className="py-3 pr-4 font-bold text-slate-900 dark:text-white">
                        {post.title}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{post.type}</td>
                      <td className="py-3 pr-4 font-semibold">{post.applicantsCount}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={post.status} />
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          to={`/recruiter/internships/${post._id}/applicants`}
                          className="font-bold text-indigo-600 hover:underline"
                        >
                          View Applicants
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
