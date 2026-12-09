import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Building2,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  IndianRupee,
  CheckCircle,
} from 'lucide-react';

export const formatStipend = (stipend) => {
  if (!stipend || (!stipend.min && !stipend.max)) return 'Unpaid / Negotiable';
  const fmt = (n) => {
    if (n >= 100000) return `${(n / 100000).toFixed(1).replace(/\.0$/, '')}L`;
    if (n >= 1000) return `${Math.round(n / 1000)}k`;
    return n;
  };
  const range =
    stipend.min && stipend.max && stipend.min !== stipend.max
      ? `₹${fmt(stipend.min)} - ₹${fmt(stipend.max)}`
      : `₹${fmt(stipend.max || stipend.min)}`;
  return `${range}/${stipend.period === 'year' ? 'yr' : 'mo'}`;
};

export default function InternshipCard({
  internship,
  onToggleSave,
  showBookmark = false,
}) {
  const companyName = internship.company?.name || 'Partner Company';
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(internship.deadline) - new Date()) / (1000 * 60 * 60 * 24))
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card transition-shadow hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-700"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-cyan-500/15 text-indigo-600 dark:text-indigo-400 font-bold text-base border border-indigo-100 dark:border-indigo-900/60">
              {companyName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                {companyName}
              </p>
              <h3 className="truncate text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {internship.title}
              </h3>
            </div>
          </div>

          {showBookmark && (
            <button
              type="button"
              onClick={() => onToggleSave?.(internship._id)}
              title={internship.isSaved ? 'Remove bookmark' : 'Save opportunity'}
              className={`rounded-lg p-2 transition ${
                internship.isSaved
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400'
                  : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${internship.isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-medium text-slate-700 dark:text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {internship.location}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 font-medium text-indigo-700 dark:text-indigo-300">
            {internship.workMode}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
            <IndianRupee className="h-3 w-3" />
            {formatStipend(internship.stipend)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {internship.duration}
          </span>
        </div>

        {internship.skillsRequired?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {internship.skillsRequired.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                {skill}
              </span>
            ))}
            {internship.skillsRequired.length > 4 && (
              <span className="text-[11px] font-medium text-slate-400 px-1 py-0.5">
                +{internship.skillsRequired.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          {typeof internship.matchScore === 'number' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 dark:bg-violet-950/60 px-2.5 py-0.5 font-bold text-violet-700 dark:text-violet-300">
              <Sparkles className="h-3 w-3" />
              {internship.matchScore}% Match
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {daysLeft > 0 ? `${daysLeft}d left` : 'Closing soon'}
            </span>
          )}
          {internship.hasApplied && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
              <CheckCircle className="h-3.5 w-3.5" /> Applied
            </span>
          )}
        </div>

        <Link
          to={`/internships/${internship._id}`}
          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          View Details →
        </Link>
      </div>
    </motion.div>
  );
}
