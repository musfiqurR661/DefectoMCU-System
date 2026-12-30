export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export const SYSTEM_STATUS_META = {
  idle: {
    label: 'SENSOR ONLINE',
    dotClass: 'bg-emerald-400 animate-pulse',
    pillClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  capturing: {
    label: 'CAPTURING...',
    dotClass: 'bg-amber-400 animate-pulse',
    pillClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  analyzing: {
    label: 'PROCESSING...',
    dotClass: 'bg-sky-400 animate-pulse',
    pillClass: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  },
  result: {
    label: 'RESULT READY',
    dotClass: 'bg-sky-400',
    pillClass: 'border-sky-500/30 bg-sky-500/10 text-sky-200',
  },
};

export const RESULT_META = {
  good: {
    badge: 'NON-DEFECTIVE',
    subtitle: 'No Defects Found — Board Clear',
    textColor: 'text-emerald-400',
    cardClass: 'border-emerald-500/40 bg-emerald-950/25',
    hudClass: 'border-emerald-500/40 bg-slate-950/90',
    pillClass: 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
    barClass: 'bg-emerald-400',
    canvasColor: '#1b8f45',
  },
  defective: {
    badge: 'DEFECTIVE',
    subtitle: 'Defect Detected — Board Failed QC',
    textColor: 'text-rose-400',
    cardClass: 'border-rose-500/40 bg-rose-950/25',
    hudClass: 'border-rose-500/40 bg-slate-950/90',
    pillClass: 'border border-rose-500/30 bg-rose-500/15 text-rose-300',
    barClass: 'bg-rose-500',
    canvasColor: '#d52f2f',
  },
  mixed: {
    badge: 'MIXED',
    subtitle: 'Defect Found — Board Failed QC',
    textColor: 'text-rose-400',
    cardClass: 'border-rose-500/40 bg-rose-950/25',
    hudClass: 'border-rose-500/40 bg-slate-950/90',
    pillClass: 'border border-rose-500/30 bg-rose-500/15 text-rose-300',
    barClass: 'bg-rose-500',
    canvasColor: '#d52f2f',
  },
  unknown: {
    badge: 'UNKNOWN',
    subtitle: 'No Board Detected in Frame',
    textColor: 'text-amber-400',
    cardClass: 'border-amber-500/40 bg-amber-950/25',
    hudClass: 'border-amber-500/40 bg-slate-950/90',
    pillClass: 'border border-amber-500/30 bg-amber-500/15 text-amber-300',
    barClass: 'bg-amber-400',
    canvasColor: '#b45309',
  },
  error: {
    badge: 'ERROR',
    subtitle: 'System / Inference Error',
    textColor: 'text-rose-400',
    cardClass: 'border-rose-500/40 bg-rose-950/25',
    hudClass: 'border-rose-500/40 bg-slate-950/90',
    pillClass: 'border border-rose-500/30 bg-rose-500/15 text-rose-300',
    barClass: 'bg-rose-500',
    canvasColor: '#d52f2f',
  },
};
