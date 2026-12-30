import React from 'react';
import { Activity, Camera, Eye } from 'lucide-react';
import { getDetectionBoxStyle, getDetectionLabelStyle } from '../utils/inspectionHelpers';

const InspectionMonitor = ({
  boardFrameRef,
  boardImageRef,
  boardFrame,
  updateBoardFrame,
  selectedImage,
  systemState,
  detections,
  currentResult,
  resultType,
  resultMeta,
}) => {
  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-slate-700/60 bg-surface-panel/90 p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.4)] backdrop-blur-md md:p-3">
      <div
        ref={boardFrameRef}
        className="viewport-grid relative min-h-[300px] flex-1 overflow-hidden rounded-xl border border-emerald-500/35 bg-surface-viewport shadow-inner sm:min-h-[380px] xl:min-h-0"
      >
        {/* Subtle optical corner reticles */}
        <span className="pointer-events-none absolute left-3 top-3 z-20 h-4 w-4 border-l-2 border-t-2 border-emerald-400/50" aria-hidden="true" />
        <span className="pointer-events-none absolute right-3 top-3 z-20 h-4 w-4 border-r-2 border-t-2 border-emerald-400/50" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 left-3 z-20 h-4 w-4 border-b-2 border-l-2 border-emerald-400/50" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 right-3 z-20 h-4 w-4 border-b-2 border-r-2 border-emerald-400/50" aria-hidden="true" />

        {/* Empty Standby State */}
        {!selectedImage && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-[0_0_32px_rgba(34,197,94,0.12)]">
              <Eye size={40} className="animate-pulse" aria-hidden="true" />
            </div>
            <p className="mt-5 font-mono text-lg font-semibold tracking-[0.22em] text-emerald-200">
              SENSOR STANDBY
            </p>
            <p className="mt-1.5 max-w-sm text-sm text-slate-400">
              Trigger the optical sensor below to upload a PCB image for automated YOLOv8 defect inspection.
            </p>
          </div>
        )}

        {/* Board Preview Image */}
        {selectedImage && (
          <div className="relative z-10 flex h-full w-full items-center justify-center p-2">
            <img
              ref={boardImageRef}
              onLoad={updateBoardFrame}
              src={selectedImage}
              alt="Inspected PCB board"
              className={`h-full max-h-full w-auto max-w-full object-contain transition-opacity duration-300 ${
                systemState === 'capturing' ? 'opacity-45' : 'opacity-100'
              }`}
            />
          </div>
        )}

        {/* Bounding Box Overlays */}
        {systemState === 'result' && detections.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
            {detections.map((det, idx) => {
              const boxStyle = getDetectionBoxStyle(det.box, boardFrame);
              const labelStyle = getDetectionLabelStyle(det.box);
              const isGoodBox = det.color === 'green';

              return (
                <div key={`${det.class}-${idx}`} className="absolute" style={boxStyle}>
                  <div
                    className={`absolute inset-0 rounded-[3px] border-2 ${
                      isGoodBox
                        ? 'border-emerald-400 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(16,185,129,0.35)]'
                        : 'border-rose-500 bg-rose-500/10 shadow-[0_0_0_1px_rgba(244,63,94,0.35)]'
                    }`}
                  />
                  <div
                    className={`absolute rounded px-2 py-1 font-mono text-[11px] font-semibold tracking-tight text-white shadow-lg ${
                      isGoodBox ? 'bg-emerald-600/95' : 'bg-rose-600/95'
                    }`}
                    style={labelStyle}
                  >
                    <span className="block truncate leading-tight">{det.class}</span>
                    <span className="block whitespace-nowrap text-[10px] font-medium leading-tight opacity-90 tabular-nums">
                      {det.confidence}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Capturing Overlay */}
        {systemState === 'capturing' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/45 backdrop-blur-[2px]">
            <div className="absolute inset-3 animate-pulse rounded-lg border-4 border-emerald-300/35" />
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-slate-900/80 text-white shadow-xl">
              <Camera size={32} className="animate-bounce" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-sm font-semibold tracking-[0.16em] text-slate-100">
              CAPTURING FRAME...
            </p>
          </div>
        )}

        {/* Analyzing Laser Scan Overlay */}
        {systemState === 'analyzing' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/65 backdrop-blur-[2px]">
            <div className="relative h-60 w-60 overflow-hidden rounded-xl border border-emerald-400/60 bg-emerald-500/5 shadow-[0_0_40px_rgba(34,197,94,0.12)] sm:h-72 sm:w-72">
              <div className="animate-scan-beam absolute left-0 top-0 h-0.5 w-full bg-emerald-300 shadow-[0_0_18px_4px_rgba(52,211,153,0.75)]" />
            </div>
            <p className="mt-5 flex items-center gap-2 font-mono text-sm font-semibold tracking-wider text-emerald-300">
              <Activity size={18} className="animate-spin" aria-hidden="true" />
              YOLO INFERENCE RUNNING...
            </p>
          </div>
        )}

        {/* Live Camera Pill */}
        <div className="absolute left-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-slate-950/85 px-3 py-1 font-mono text-[11px] font-bold tracking-[0.14em] text-rose-300 shadow-lg backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" aria-hidden="true" />
          LIVE
        </div>

        {/* Floating Result HUD */}
        {systemState === 'result' && currentResult && resultMeta && (
          <div
            className={`absolute right-4 top-4 z-30 rounded-xl border px-4 py-2.5 shadow-2xl backdrop-blur-md ${resultMeta.hudClass}`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Inspection Result
            </p>
            <p className={`mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl ${resultMeta.textColor}`}>
              {resultMeta.badge}
            </p>
            <p className="text-xs font-medium text-slate-300">{resultMeta.subtitle}</p>
            {resultType !== 'unknown' && resultType !== 'error' && (
              <p className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                {currentResult.confidence}% Confidence
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InspectionMonitor;
