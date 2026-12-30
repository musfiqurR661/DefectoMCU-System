import React from 'react';
import { Printer, RotateCcw, Scan } from 'lucide-react';

const ControlDeck = ({
  fileInputRef,
  onSensorTrigger,
  onReset,
  onDownloadLabel,
  systemState,
  detectionCount,
}) => {
  const canPrint = systemState === 'result';

  return (
    <div className="mt-3 grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-3">
      <div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={onSensorTrigger}
          accept="image/*"
          className="sr-only"
          id="sensor-trigger"
        />
        <label
          htmlFor="sensor-trigger"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className="flex h-full min-h-[78px] cursor-pointer items-center justify-center gap-3 rounded-xl border border-emerald-400/40 bg-emerald-600 px-4 py-3.5 text-left text-white shadow-[0_8px_24px_rgba(16,185,129,0.22)] transition-colors duration-150 hover:bg-emerald-500 active:bg-emerald-700"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
            <Scan size={22} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-bold leading-tight">Trigger Sensor</span>
            <span className="mt-0.5 block truncate text-xs font-medium text-emerald-100">
              Upload Board Image
            </span>
          </div>
        </label>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="flex min-h-[78px] cursor-pointer items-center justify-center gap-3 rounded-xl border border-slate-600/70 bg-surface-elevated px-4 py-3.5 text-left text-slate-100 shadow-md transition-colors duration-150 hover:border-slate-500 hover:bg-slate-700/80 active:bg-slate-800"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-200">
          <RotateCcw size={20} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="block truncate text-base font-bold leading-tight">Reset System</span>
          <span className="mt-0.5 block truncate text-xs font-medium text-slate-400">
            Clear Current Frame
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={onDownloadLabel}
        disabled={!canPrint}
        className={`flex min-h-[78px] items-center justify-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors duration-150 ${
          canPrint
            ? 'cursor-pointer border-sky-400/40 bg-sky-600 text-white shadow-[0_8px_24px_rgba(2,132,199,0.22)] hover:bg-sky-500 active:bg-sky-700'
            : 'cursor-not-allowed border-slate-700/60 bg-slate-900/60 text-slate-500'
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            canPrint ? 'bg-white/15 text-white' : 'bg-slate-800/80 text-slate-500'
          }`}
        >
          <Printer size={20} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="block truncate text-base font-bold leading-tight">
            {canPrint && detectionCount > 1 ? `Print Labels (${detectionCount})` : 'Print Label'}
          </span>
          <span
            className={`mt-0.5 block truncate text-xs font-medium ${
              canPrint ? 'text-sky-100' : 'text-slate-500'
            }`}
          >
            {canPrint && detectionCount > 1 ? 'Download Component Sheet' : 'Download QC Sticker'}
          </span>
        </div>
      </button>
    </div>
  );
};

export default ControlDeck;
