export const getResultType = (result) => {
  if (!result) return null;
  if (result.result_type) return result.result_type;
  if (result.color === 'green') return 'good';
  if (result.color === 'yellow' || result.status === 'UNKNOWN') return 'unknown';
  if (result.status === 'SYSTEM ERROR') return 'error';

  const all = result.all_detections || [];
  const hasGood = all.some((d) => d.color === 'green');
  const hasDefect = all.some((d) => d.color !== 'green');
  if (hasGood && hasDefect) return 'mixed';
  return 'defective';
};

export const splitDetections = (result) => {
  const allDetections = result?.all_detections || [];
  const defectDetections = result?.defect_detections
    || allDetections.filter((d) => (d.is_defect ?? d.color !== 'green'));
  const goodDetections = result?.good_detections
    || allDetections.filter((d) => !(d.is_defect ?? d.color !== 'green'));

  return { allDetections, defectDetections, goodDetections };
};

export const getLogCounts = (log) => {
  const all = log.all_detections || [];
  const defectCount = log.summary?.defect_count
    ?? all.filter((d) => (d.is_defect ?? d.color !== 'green')).length;
  const goodCount = log.summary?.good_count
    ?? all.filter((d) => !(d.is_defect ?? d.color !== 'green')).length;

  return { defectCount, goodCount, totalCount: all.length };
};

export const parsePercentValue = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return 0;
  return Number.parseFloat(value.replace('%', '')) || 0;
};

export const getDetectionBoxStyle = (box, boardFrame) => {
  const rawLeftPct = parsePercentValue(box.left);
  const rawTopPct = parsePercentValue(box.top);
  const rawWidthPct = parsePercentValue(box.width);
  const rawHeightPct = parsePercentValue(box.height);

  const leftPct = Math.min(100, Math.max(0, rawLeftPct));
  const topPct = Math.min(100, Math.max(0, rawTopPct));
  const widthPct = Math.min(100 - leftPct, Math.max(0, rawWidthPct));
  const heightPct = Math.min(100 - topPct, Math.max(0, rawHeightPct));

  return {
    left: `${boardFrame.left + (leftPct / 100) * boardFrame.width}px`,
    top: `${boardFrame.top + (topPct / 100) * boardFrame.height}px`,
    width: `${(widthPct / 100) * boardFrame.width}px`,
    height: `${(heightPct / 100) * boardFrame.height}px`,
  };
};

export const getDetectionLabelStyle = (box) => {
  const topPct = parsePercentValue(box.top);
  const nearTopEdge = topPct < 10;

  return nearTopEdge
    ? { top: '4px', left: '4px', maxWidth: '210px' }
    : { bottom: '100%', left: '0px', transform: 'translateY(-4px)', maxWidth: '210px' };
};
