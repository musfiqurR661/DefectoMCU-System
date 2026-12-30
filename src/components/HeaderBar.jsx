import React from 'react';
import { Cpu, Wifi } from 'lucide-react';
import { SYSTEM_STATUS_META } from '../constants/inspection';

const HeaderBar = ({ systemState }) => {
  const statusMeta = SYSTEM_STATUS_META[systemState] || SYSTEM_STATUS_META.idle;

  return (
    <header className="mb-3 shrink-0 rounded-2xl border border-slate-700/60 bg-surface-panel/90 px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md md:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/25 to-emerald-600/10 text-emerald-400 shadow-inner">
            <Cpu size={22} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
                DefectoMCU Monitor
              </h1>
              <span className="hidden rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-300 sm:inline-block">
                AOI Console
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Wifi size={13} className="shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="truncate">Connected to Neural Engine</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/70 bg-slate-900/80 px-3.5 py-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              System
            </span>
            <span
              className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tracking-wider ${statusMeta.pillClass}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
              {statusMeta.label}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default HeaderBar;
