import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

function AnimatedNumber({ value }) {
  const numeric = typeof value === 'number' ? value : Number(value);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (Number.isNaN(numeric)) return;
    let frame;
    const duration = 550;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(numeric * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [numeric]);

  if (Number.isNaN(numeric)) return value;
  return <>{display}</>;
}

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'indigo', delay = 0 }) {
  const accents = {
    indigo: 'from-indigo-500/20 to-violet-500/10 text-indigo-600 dark:text-indigo-400 ring-indigo-500/15',
    emerald: 'from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/15',
    amber: 'from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/15',
    rose: 'from-rose-500/20 to-pink-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/15',
    cyan: 'from-cyan-500/20 to-sky-500/10 text-cyan-600 dark:text-cyan-400 ring-cyan-500/15',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.28, delay }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-card transition-shadow hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-800/80"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
            {title}
          </p>
          <p className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            <AnimatedNumber value={value} />
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-1 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${
              accents[accent] || accents.indigo
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
