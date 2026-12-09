import { Link } from 'react-router-dom';

export default function BrandLogo({ showTagline = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3 group">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 p-2 shadow-lg shadow-indigo-500/25 transition-transform group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-6 w-6 text-white"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 3L2 8.5L12 14L22 8.5L12 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 11V16.5C6 18.433 8.686 20 12 20C15.314 20 18 18.433 18 16.5V11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="15" r="2" fill="currentColor" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          Campus<span className="gradient-text">Connect</span>
        </span>
        {showTagline && (
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Discover Opportunities. Build Your Future.
          </p>
        )}
      </div>
    </Link>
  );
}
