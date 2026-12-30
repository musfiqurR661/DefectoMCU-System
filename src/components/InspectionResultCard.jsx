import React from 'react';
import { Activity, AlertTriangle, CheckCircle, ThumbsDown, ThumbsUp } from 'lucide-react';

const InspectionResultCard = ({
  currentResult,
  resultType,
  resultMeta,
  defectDetections,
  goodDetections,
  verificationStatus,
  onVerify,
}) => {
  return (
    <div
      className={`shrink-0 rounded-2xl border p-4 shadow-[0_14px_32px_rgba(0,0,0,0.35)] backdrop-blur-md transition-colors duration-200 ${
        !currentResult || !resultMeta
          ? 'border-slate-700/60 bg-surface-panel/90'
          : resultMeta.cardClass
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Inspection Result
        </p>
        {currentResult && (
          <span className="font-mono text-[11px] font-medium text-slate-400 tabular-nums">
            {currentResult.id}
          </span>
        )}
      </div>

      {!currentResult || !resultMeta ? (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-700/50 bg-slate-900/60 px-4 py-4 text-sm font-medium text-slate-400">
          <Activity size={20} className="shrink-0 text-slate-500" aria-hidden="true" />
          <span>Waiting for sensor trigger...</span>
        </div>
      ) : (
        <>
          <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${resultMeta.textColor}`}>
                {resultMeta.badge}
              </div>
              <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-slate-300">
                {resultMeta.subtitle}
              </p>
            </div>
            <div className="rounded-lg border border-slate-700/70 bg-slate-900/80 px-2.5 py-1.5 text-right">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Confidence
              </span>
              <span className="font-mono text-base font-bold text-slate-100 tabular-nums">
                {resultType === 'unknown' ? '0.0%' : `${currentResult.confidence}%`}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-700/70 bg-slate-900/75 px-3 py-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Primary Class
            </span>
            <span className="truncate font-mono text-sm font-semibold text-slate-100">
              {currentResult.details}
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-slate-700/70 bg-slate-900/75 p-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Detected Defects ({defectDetections.length})
              </p>
              {goodDetections.length > 0 && (
                <span className="font-mono text-[11px] font-medium text-emerald-400">
                  {goodDetections.length} good
                </span>
              )}
            </div>

            <div className="custom-scrollbar mt-2 max-h-28 space-y-1.5 overflow-y-auto pr-1">
              {resultType === 'unknown' ? (
                <p className="text-sm font-medium text-amber-300">
                  No board or component detected in frame
                </p>
              ) : defectDetections.length === 0 ? (
                <p className="text-sm font-medium text-emerald-400">No defects detected</p>
              ) : (
                defectDetections.map((d, i) => (
                  <div
                    key={`defect-${d.class}-${i}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate font-semibold text-rose-300">{d.class}</span>
                    <span className="shrink-0 font-mono font-semibold text-slate-200 tabular-nums">
                      {d.confidence}%
                    </span>
                  </div>
                ))
              )}

              {goodDetections.length > 0 && (
                <div className="border-t border-slate-700/70 pt-2">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Good Components ({goodDetections.length})
                  </p>
                  <div className="space-y-1.5">
                    {goodDetections.map((d, i) => (
                      <div
                        key={`good-${d.class}-${i}`}
                        className="flex items-center justify-between gap-2 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-xs"
                      >
                        <span className="truncate font-semibold text-emerald-300">{d.class}</span>
                        <span className="shrink-0 font-mono font-semibold text-slate-200 tabular-nums">
                          {d.confidence}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 border-t border-slate-700/60 pt-3">
            {!verificationStatus ? (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onVerify(true)}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300 transition-colors duration-150 hover:bg-emerald-500/20"
                >
                  <ThumbsUp size={15} aria-hidden="true" />
                  Correct
                </button>
                <button
                  type="button"
                  onClick={() => onVerify(false)}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-300 transition-colors duration-150 hover:bg-amber-500/20"
                >
                  <ThumbsDown size={15} aria-hidden="true" />
                  Incorrect
                </button>
              </div>
            ) : (
              <div
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold ${
                  verificationStatus === 'correct'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                }`}
              >
                {verificationStatus === 'correct' ? (
                  <CheckCircle size={16} aria-hidden="true" />
                ) : (
                  <AlertTriangle size={16} aria-hidden="true" />
                )}
                Review Recorded
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default InspectionResultCard;
