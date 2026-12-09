import { motion } from 'framer-motion';
import { CheckCircle2, Circle, XCircle, Clock } from 'lucide-react';

const POSITIVE_STAGES = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected'];

/**
 * Visual Application Tracking Timeline:
 * Applied -> Under Review -> Shortlisted -> Interview -> Selected / Rejected
 */
export default function ApplicationTimeline({ currentStatus, statusHistory = [] }) {
  const isRejected = currentStatus === 'Rejected';
  const historyMap = new Map(statusHistory.map((h) => [h.status, h]));

  const currentIdx = isRejected
    ? Math.max(
        0,
        statusHistory.reduce((acc, h) => {
          const idx = POSITIVE_STAGES.indexOf(h.status);
          return idx > acc ? idx : acc;
        }, 0)
      )
    : POSITIVE_STAGES.indexOf(currentStatus);

  const stages = isRejected
    ? [...POSITIVE_STAGES.slice(0, currentIdx + 1), 'Rejected']
    : POSITIVE_STAGES;

  return (
    <div className="w-full py-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        {stages.map((stage, idx) => {
          const isFinalRejected = stage === 'Rejected';
          const isCompleted = !isFinalRejected && idx <= currentIdx;
          const isCurrent = stage === currentStatus;
          const historyItem = historyMap.get(stage);

          return (
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.06 }}
              className="relative flex flex-1 items-start gap-3 sm:flex-col sm:items-center sm:text-center"
            >
              {/* Mobile vertical connector */}
              {idx < stages.length - 1 && (
                <div
                  className={`sm:hidden absolute left-4 top-8 h-full w-0.5 -translate-x-1/2 ${
                    idx < currentIdx && !isFinalRejected
                      ? 'bg-indigo-600 dark:bg-indigo-500'
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              )}

              {/* Desktop horizontal connector */}
              {idx < stages.length - 1 && (
                <div
                  className={`hidden sm:block absolute top-4 left-1/2 w-full h-0.5 -z-0 transition-colors duration-500 ${
                    idx < currentIdx && !isFinalRejected
                      ? 'bg-gradient-to-r from-emerald-500 to-indigo-600'
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              )}

              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: isCurrent ? 1.08 : 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                  isFinalRejected
                    ? 'border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400'
                    : isCurrent
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/30 ring-4 ring-indigo-500/20'
                    : isCompleted
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400'
                }`}
              >
                {isFinalRejected ? (
                  <XCircle className="h-4 w-4" />
                ) : isCompleted ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : isCurrent ? (
                  <Clock className="h-4 w-4 animate-pulse" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
              </motion.div>

              <div className="min-w-0 pb-1 sm:pb-0">
                <p
                  className={`text-xs font-bold ${
                    isFinalRejected
                      ? 'text-rose-600 dark:text-rose-400'
                      : isCurrent
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : isCompleted
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {stage}
                </p>
                {historyItem?.updatedAt && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {new Date(historyItem.updatedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
