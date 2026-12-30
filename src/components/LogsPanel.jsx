import React from 'react';
import { AlertTriangle, CheckCheck, Database, FileText, Server } from 'lucide-react';
import { RESULT_META } from '../constants/inspection';
import { getLogCounts, getResultType } from '../utils/inspectionHelpers';

const LogsPanel = ({ logs, onExportCSV }) => {
  return (
    <div className="flex min-h-[220px] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-surface-panel/90 shadow-[0_14px_32px_rgba(0,0,0,0.35)] backdrop-blur-md xl:min-h-0">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-700/60 bg-slate-900/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Database size={17} className="shrink-0 text-emerald-400" aria-hidden="true" />
          <h2 className="truncate text-sm font-bold tracking-wide text-slate-100">
            Database Logs
          </h2>
          <span className="rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-300 tabular-nums">
            {logs.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onExportCSV}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-600/80 bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors duration-150 hover:border-slate-500 hover:bg-slate-700"
        >
          <FileText size={13} aria-hidden="true" />
          Export CSV
        </button>
      </div>

      <div className="custom-scrollbar flex-1 space-y-2 overflow-y-auto p-3">
        {logs.length === 0 ? (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center text-center text-slate-500">
            <Server size={32} className="text-slate-600" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-slate-400">No records yet</p>
            <p className="mt-0.5 text-xs text-slate-500">Completed inspections will appear here</p>
          </div>
        ) : (
          logs.map((log, i) => {
            const logType = getResultType(log);
            const logMeta = RESULT_META[logType] || RESULT_META.error;
            const { defectCount, goodCount } = getLogCounts(log);
            const logDetailText = logType === 'unknown'
              ? 'No board detected'
              : `${defectCount} defect${defectCount === 1 ? '' : 's'}, ${goodCount} good`;

            return (
              <div
                key={`${log.id}-${i}`}
                className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-700/50 bg-slate-900/70 px-3 py-2.5 transition-colors duration-150 hover:border-slate-600 hover:bg-slate-800/80"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className={`h-9 w-1.5 shrink-0 rounded-full ${logMeta.barClass}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-mono text-xs font-bold text-slate-100">
                        {log.id}
                      </p>
                      <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-400">
                      <span>{logDetailText}</span>
                      {log.verification && (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            log.verification === 'Correct' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {log.verification === 'Correct' ? (
                            <CheckCheck size={12} aria-hidden="true" />
                          ) : (
                            <AlertTriangle size={12} aria-hidden="true" />
                          )}
                          {log.verification}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 font-mono text-[11px] font-bold tracking-wider ${logMeta.pillClass}`}
                >
                  {logMeta.badge}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default LogsPanel;
