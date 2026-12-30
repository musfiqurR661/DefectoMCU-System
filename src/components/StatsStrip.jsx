import React from 'react';

const StatsStrip = ({ stats, defectRate }) => {
  return (
    <div className="grid shrink-0 grid-cols-3 gap-2.5">
      <div className="rounded-xl border border-slate-700/60 bg-surface-panel/90 px-3.5 py-3 shadow-md">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Total Scanned
        </p>
        <p className="mt-1 font-mono text-2xl font-bold text-slate-50 tabular-nums">
          {stats.total}
        </p>
      </div>

      <div className="rounded-xl border border-emerald-500/30 bg-surface-panel/90 px-3.5 py-3 shadow-md">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Non-Defective
        </p>
        <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
          {stats.passed}
        </p>
      </div>

      <div className="rounded-xl border border-rose-500/30 bg-surface-panel/90 px-3.5 py-3 shadow-md">
        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Defect Rate
        </p>
        <p className="mt-1 font-mono text-2xl font-bold text-rose-400 tabular-nums">
          {defectRate}%
        </p>
      </div>
    </div>
  );
};

export default StatsStrip;
