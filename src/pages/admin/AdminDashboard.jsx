import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Briefcase,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  GraduationCap,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#8b5cf6', '#06b6d4', '#10b981', '#f43f5e'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then(({ data: res }) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};

  return (
    <DashboardLayout
      title="Admin Analytics Dashboard"
      subtitle="Platform-wide metrics, user registrations, applications, and audit activity"
      actions={
        <Link to="/admin/applications" className="btn-primary py-2 text-xs">
          <FileSpreadsheet className="h-4 w-4" /> Reports &amp; Review
        </Link>
      }
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 5 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard
              title="Total Students"
              value={stats.totalStudents ?? 0}
              icon={GraduationCap}
              accent="indigo"
              delay={0}
            />
            <StatCard
              title="Total Recruiters"
              value={stats.totalRecruiters ?? 0}
              icon={Users}
              accent="cyan"
              delay={0.05}
            />
            <StatCard
              title="Total Internships"
              value={stats.totalInternships ?? 0}
              subtitle={`${stats.expiredOpportunities ?? 0} expired`}
              icon={Briefcase}
              accent="amber"
              delay={0.1}
            />
            <StatCard
              title="Active Roles"
              value={stats.activeOpportunities ?? 0}
              icon={CheckCircle2}
              accent="emerald"
              delay={0.15}
            />
            <StatCard
              title="Applications"
              value={stats.totalApplications ?? 0}
              subtitle={`${stats.totalCompanies ?? 0} companies`}
              icon={Building2}
              accent="rose"
              delay={0.2}
            />
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Registrations &amp; Applications
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                6-month platform growth from MongoDB records
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.monthlyChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="students" name="Students" fill="#6366f1" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="recruiters" name="Recruiters" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                    <Bar
                      dataKey="applications"
                      name="Applications"
                      fill="#10b981"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Application Status Mix
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                Distribution by stage
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.applicationStatusChart || []}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="45%"
                      innerRadius={45}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {(data?.applicationStatusChart || []).map((entry, idx) => (
                        <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Applications & Activities */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Applications
                </h3>
                <Link
                  to="/admin/applications"
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="space-y-3">
                {(data?.recentApplications || []).slice(0, 6).map((app) => (
                  <div
                    key={app._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {app.student?.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {app.internship?.title} &middot; {app.internship?.company?.name}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                <Activity className="h-4 w-4 text-indigo-600" /> Recent Platform Activity
              </h3>
              <div className="space-y-3">
                {(data?.recentActivities || []).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-slate-900 dark:text-white">{act.title}</p>
                      <span className="text-[11px] text-slate-400">
                        {new Date(act.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">{act.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
