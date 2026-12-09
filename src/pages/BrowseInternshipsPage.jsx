import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InternshipCard from '../components/InternshipCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BrowseInternshipsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    type: 'all',
    workMode: 'all',
    experienceLevel: 'all',
    duration: 'all',
    minStipend: '',
    sort: 'newest',
    page: 1,
  });

  const [internships, setInternships] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeFilterCount = [
    filters.search,
    filters.location,
    filters.type !== 'all' ? filters.type : '',
    filters.workMode !== 'all' ? filters.workMode : '',
    filters.experienceLevel !== 'all' ? filters.experienceLevel : '',
    filters.duration !== 'all' ? filters.duration : '',
    filters.minStipend,
  ].filter(Boolean).length;

  const fetchInternships = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        limit: 9,
      };
      const { data } = await api.get('/internships', { params });
      setInternships(data.internships || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (_) {
      setInternships([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  const handleToggleSave = async (internshipId) => {
    if (!user || user.role !== 'student') return;
    try {
      const { data } = await api.post(`/saved/${internshipId}`);
      setInternships((prev) =>
        prev.map((item) =>
          item._id === internshipId ? { ...item, isSaved: data.saved } : item
        )
      );
    } catch (_) {
      // Handled gracefully
    }
  };

  const resetFilters = () => {
    setSearchParams({});
    setFilters({
      search: '',
      location: '',
      type: 'all',
      workMode: 'all',
      experienceLevel: 'all',
      duration: 'all',
      minStipend: '',
      sort: 'newest',
      page: 1,
    });
  };

  const FilterFields = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Filter className="h-4 w-4 text-indigo-600" /> Filters
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-indigo-100 dark:bg-indigo-950 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
              {activeFilterCount}
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
          Search Title, Skill, Company
        </label>
        <div className="relative group">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            placeholder="React, Node.js, NovaTech..."
            className="input-field pl-10 py-2 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
          Location
        </label>
        <input
          type="text"
          value={filters.location}
          onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value, page: 1 }))}
          placeholder="Bengaluru, Remote..."
          className="input-field py-2 text-xs"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Opportunity Type
          </label>
          <select
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value, page: 1 }))}
            className="input-field py-2 text-xs"
          >
            <option value="all">All Types</option>
            <option value="Internship">Internship</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Work Mode
          </label>
          <select
            value={filters.workMode}
            onChange={(e) => setFilters((f) => ({ ...f, workMode: e.target.value, page: 1 }))}
            className="input-field py-2 text-xs"
          >
            <option value="all">Any Mode</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Duration
          </label>
          <select
            value={filters.duration}
            onChange={(e) => setFilters((f) => ({ ...f, duration: e.target.value, page: 1 }))}
            className="input-field py-2 text-xs"
          >
            <option value="all">Any Duration</option>
            <option value="3 Months">3 Months</option>
            <option value="4 Months">4 Months</option>
            <option value="6 Months">6 Months</option>
            <option value="Full-Time">Full-Time</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Experience Level
          </label>
          <select
            value={filters.experienceLevel}
            onChange={(e) =>
              setFilters((f) => ({ ...f, experienceLevel: e.target.value, page: 1 }))
            }
            className="input-field py-2 text-xs"
          >
            <option value="all">All Levels</option>
            <option value="Fresher">Fresher</option>
            <option value="0-1 Years">0-1 Years</option>
            <option value="1-2 Years">1-2 Years</option>
            <option value="2+ Years">2+ Years</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
          Min Monthly Stipend / Salary (₹)
        </label>
        <input
          type="number"
          min="0"
          step="5000"
          value={filters.minStipend}
          onChange={(e) => setFilters((f) => ({ ...f, minStipend: e.target.value, page: 1 }))}
          placeholder="e.g. 20000"
          className="input-field py-2 text-xs"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Explore Internships &amp; Jobs
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Showing {pagination.total} live opportunities
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden btn-secondary py-2 px-3 text-xs"
            >
              {mobileFiltersOpen ? <X className="h-4 w-4" /> : <Filter className="h-4 w-4 text-indigo-600" />}
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <SlidersHorizontal className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={filters.sort}
                onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}
                className="input-field py-2 text-xs font-semibold w-full sm:w-44"
              >
                <option value="newest">Sort: Most Recent</option>
                <option value="stipend_desc">Sort: Highest Stipend</option>
                <option value="popular">Sort: Most Popular</option>
                <option value="deadline_asc">Sort: Closing Soon</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Mobile Collapsible Filter Panel */}
        <AnimatePresence>
          {mobileFiltersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden overflow-hidden mt-4"
            >
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-card">
                <FilterFields />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 grid gap-6 lg:grid-cols-4">
          {/* Desktop Sticky Filters Sidebar */}
          <aside className="hidden lg:block rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 h-fit sticky top-24 shadow-card">
            <FilterFields />
          </aside>

          {/* Results Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid gap-5 md:grid-cols-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-56 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70"
                  />
                ))}
              </div>
            ) : internships.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 sm:p-12 text-center"
              >
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  No matching opportunities found
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Try adjusting your search keywords or clearing filters.
                </p>
                <button type="button" onClick={resetFilters} className="btn-primary mt-4">
                  Clear All Filters
                </button>
              </motion.div>
            ) : (
              <>
                <div className="grid gap-5 md:grid-cols-2">
                  {internships.map((item, idx) => (
                    <InternshipCard
                      key={item._id}
                      internship={item}
                      index={idx}
                      showBookmark={user?.role === 'student'}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      Previous
                    </button>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 px-2">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
