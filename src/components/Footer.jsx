import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function Footer({ compact = false }) {
  if (compact) {
    return (
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
          <p>© 2026 CampusConnect. All Rights Reserved.</p>
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            Made with <span className="text-rose-500">❤️</span> by{' '}
            <span className="gradient-text font-bold">Kavi</span>
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Centralized career launchpad built for college students to discover verified
              internships, upload resumes, track application pipelines, and connect directly with
              forward-thinking recruiters.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/internships" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Browse Internships
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/register?role=recruiter" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Recruiter Portal
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Career Hub
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>Resume &amp; ATS Scoring</li>
              <li>Skill-Matched Recommendations</li>
              <li>Real-Time Pipeline Tracking</li>
              <li>Campus Placement Analytics</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-6 text-sm text-slate-500 dark:text-slate-400 sm:flex-row">
          <p>© 2026 CampusConnect. All Rights Reserved.</p>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800">
            Made with <span className="text-rose-500">❤️</span> by{' '}
            <span className="gradient-text font-extrabold">Kavi</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
