import React from 'react';
import { Wifi } from 'lucide-react';

const ToastNotification = ({ message }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2"
    >
      <div className="flex items-center gap-2.5 rounded-full border border-emerald-500/40 bg-slate-950/95 px-5 py-2.5 text-sm font-semibold text-slate-100 shadow-[0_14px_32px_rgba(0,0,0,0.55)] backdrop-blur-md">
        <Wifi size={16} className="shrink-0 text-emerald-400" aria-hidden="true" />
        <span className="whitespace-nowrap">{message}</span>
      </div>
    </div>
  );
};

export default ToastNotification;
