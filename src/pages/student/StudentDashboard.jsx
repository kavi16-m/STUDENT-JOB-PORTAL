import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import InternshipCard from '../../components/InternshipCard';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/students/dashboard'), api.get('/students/recommendations')])
      .then(([dashRes, recRes]) => {
        setData(dashRes.data);
        setRecommendations(recRes.data.recommendations || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'}!`}
      subtitle="Track your applications, profile completion, and matched opportunities"
      actions={
        <Link to="/internships" className="btn-primary py-2 text-xs">
          Explore Jobs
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
          {/* Profile Completion Banner */}
          <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 p-6 text-white shadow-lg">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                  Profile Readiness
                </p>
                <h2 className="mt-1 text-xl font-extrabold">
                  Your Career Profile is {stats.profileCompletion || 0}% Complete
                </h2>
                <p className="mt-1 text-xs text-indigo-100">
                  Complete your skills, projects, and PDF resume to maximize recruiter shortlists.
                </p>
              </div>
              <Link
                to="/student/profile"
                className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-700 shadow hover:bg-indigo-50"
              >
                Update Profile &amp; Resume
              </Link>
            </div>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/25">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.profileCompletion || 0}%` }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="h-full rounded-full bg-white"
              />
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard
              title="Total Applications"
              value={stats.totalApplications ?? 0}
              subtitle="All submitted roles"
              icon={Briefcase}
              accent="indigo"
              delay={0}
            />
            <StatCard
              title="Pending Review"
              value={stats.pendingApplications ?? 0}
              subtitle="Applied & Under Review"
              icon={Clock}
              accent="amber"
              delay={0.05}
            />
            <StatCard
              title="Shortlisted / Selected"
              value={stats.shortlistedApplications ?? 0}
              subtitle="Shortlisted, Interview & Selected"
              icon={CheckCircle2}
              accent="emerald"
              delay={0.1}
            />
            <StatCard
              title="Rejected"
              value={stats.rejectedApplications ?? 0}
              subtitle="Closed applications"
              icon={XCircle}
              accent="rose"
              delay={0.15}
            />
          </div>

          {/* Chart + Recent Notifications */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Application Activity
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    6-month submission and shortlisting trend
                  </p>
                </div>
                <UserCheck className="h-5 w-5 text-indigo-500" />
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.activityChart || []}>
                    <defs>
                      <linearGradient id="appliedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="shortGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="applied"
                      name="Applied"
                      stroke="#6366f1"
                      fillOpacity={1}
                      fill="url(#appliedGrad)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="shortlisted"
                      name="Shortlisted"
                      stroke="#10b981"
                      fillOpacity={1}
                      fill="url(#shortGrad)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Notifications */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Bell className="h-4 w-4 text-indigo-600" /> Notifications
                  </h3>
                  <Link
                    to="/notifications"
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="space-y-3">
                  {(data?.notifications || []).slice(0, 4).map((n) => (
                    <div
                      key={n._id}
                      className={`rounded-xl border p-3 text-xs ${
                        n.isRead
                          ? 'border-slate-100 dark:border-slate-800'
                          : 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/30'
                      }`}
                    >
                      <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                      <p className="mt-0.5 text-slate-500 dark:text-slate-400 line-clamp-2">
                        {n.message}
                      </p>
                    </div>
                  ))}
                  {(!data?.notifications || data.notifications.length === 0) && (
                    <p className="text-xs text-slate-500">No notifications yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Recommended Based on Skills */}
          {recommendations.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-violet-500" /> Recommended For Your Skills
                </h3>
                <Link
                  to="/internships"
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Browse more →
                </Link>
              </div>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {recommendations.slice(0, 3).map((item) => (
                  <InternshipCard key={item._id} internship={item} />
                ))}
              </div>
            </div>
          )}

          {/* Recent Applications & Saved Opportunities */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Applications
                </h3>
                <Link
                  to="/student/applications"
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Track Timeline →
                </Link>
              </div>
              <div className="space-y-3">
                {(data?.recentApplications || []).map((app) => (
                  <div
                    key={app._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {app.internship?.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {app.internship?.company?.name} &middot; {app.matchScore}% match
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
                {(!data?.recentApplications || data.recentApplications.length === 0) && (
                  <p className="text-xs text-slate-500">You haven&apos;t applied to any roles yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-indigo-600" /> Saved Opportunities
                </h3>
                <Link
                  to="/student/saved"
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="space-y-3">
                {(data?.savedOpportunities || []).map((item) => (
                  <Link
                    key={item._id}
                    to={`/internships/${item._id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3 hover:border-indigo-300 dark:hover:border-indigo-700 transition"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {item.company?.name} &middot; {item.location}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-indigo-600">Apply →</span>
                  </Link>
                ))}
                {(!data?.savedOpportunities || data.savedOpportunities.length === 0) && (
                  <p className="text-xs text-slate-500">
                    Bookmark interesting opportunities while browsing.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
