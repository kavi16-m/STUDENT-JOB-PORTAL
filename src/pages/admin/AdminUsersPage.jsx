import { useEffect, useState } from 'react';
import { Search, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', {
        params: { role: roleFilter, search },
      });
      setUsers(data.users || []);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleToggleStatus = async (user) => {
    try {
      const { data } = await api.patch(`/admin/users/${user._id}/status`, {
        isActive: !user.isActive,
      });
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, isActive: data.user.isActive } : u))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Permanently delete ${user.name} (${user.email})?`)) return;
    try {
      await api.delete(`/admin/users/${user._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete user.');
    }
  };

  return (
    <DashboardLayout
      title="Manage Students & Recruiters"
      subtitle="Activate, deactivate, or audit registered user accounts"
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['all', 'student', 'recruiter', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize ${
                roleFilter === r
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers();
          }}
          className="flex gap-2"
        >
          <div className="relative group">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="input-field pl-10 py-2 text-xs w-full sm:w-60"
            />
          </div>
          <button type="submit" className="btn-secondary py-2 text-xs">
            Search
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-card">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
              <th className="p-4">Name &amp; Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Profile Info</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">
                  Loading users...
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id}>
                  <td className="p-4">
                    <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                    <p className="text-slate-500">{u.email}</p>
                  </td>
                  <td className="p-4">
                    <span className="rounded-md bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 font-bold uppercase text-indigo-700 dark:text-indigo-300">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-300">
                    {u.role === 'student' && u.studentProfile
                      ? `${u.studentProfile.college || 'College N/A'} (${
                          u.studentProfile.profileCompletion || 0
                        }% complete)`
                      : u.role === 'recruiter' && u.recruiterProfile
                      ? u.recruiterProfile.company?.name || 'No company yet'
                      : 'Platform Admin'}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                        u.isActive
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {u.role !== 'admin' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className="btn-secondary py-1.5 px-2.5 text-xs"
                        >
                          {u.isActive ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5 text-amber-500" /> Suspend
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Activate
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          className="inline-flex items-center rounded-xl border border-rose-200 dark:border-rose-800 p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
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
