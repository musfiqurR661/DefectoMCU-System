import { groupDetectionsForLabels } from './inspectionHelpers';

const MAX_VISIBLE_DEFECT_LINES = 5;

const drawLabelCard = (ctx, x, y, w, h, item, index, total, currentResult, resultMeta) => {
  const isFallback = item.isFallback;
  const isDefect = item.isDefect;
  const accentColor = isFallback
    ? (resultMeta?.canvasColor || '#b45309')
    : isDefect
      ? '#d52f2f'
      : '#1b8f45';
  const badgeText = isFallback
    ? (resultMeta?.badge || 'UNKNOWN')
    : isDefect
      ? 'DEFECTIVE'
      : 'PASS';
  const qcStatusText = isFallback
    ? (currentResult.status || 'NO BOARD DETECTED')
    : isDefect
      ? `Failed QC — ${item.totalDefectBoxes} Defect${item.totalDefectBoxes === 1 ? '' : 's'} Found`
      : 'Passed QC — Good Component';

  // Outer dashed cut guide
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
  ctx.restore();

  // White card background & solid frame
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2f3e46';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  // Left colored status strip
  ctx.fillStyle = accentColor;
  ctx.fillRect(x, y, 12, h);

  const contentX = x + 28;
  const rightX = x + w - 20;

  // Header row
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 19px "Fira Sans", sans-serif';
  ctx.fillText('DefectoMCU Inspection Label', contentX, y + 34);

  ctx.fillStyle = '#64748b';
  ctx.font = '700 14px "Fira Code", monospace';
  const counterText = `#${index + 1} / ${total}`;
  const counterWidth = ctx.measureText(counterText).width;
  ctx.fillText(counterText, rightX - counterWidth, y + 34);

  // ID & timestamp
  ctx.fillStyle = '#475569';
  ctx.font = '600 12px "Fira Code", monospace';
  const itemId = total > 1 ? `${currentResult.id}-${index + 1}` : currentResult.id;
  ctx.fillText(`ID: ${itemId}   |   Time: ${currentResult.timestamp}`, contentX, y + 58);

  // Divider line
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, y + 70);
  ctx.lineTo(rightX, y + 70);
  ctx.stroke();

  // Big status badge & max confidence
  ctx.font = '800 38px "Fira Sans", sans-serif';
  ctx.fillStyle = accentColor;
  ctx.fillText(badgeText, contentX, y + 116);

  if (!isFallback) {
    ctx.fillStyle = '#334155';
    ctx.font = '700 14px "Fira Code", monospace';
    const confText = `${item.confidence}% CONF`;
    const confW = ctx.measureText(confText).width;
    ctx.fillText(confText, rightX - confW, y + 112);
  }

  // Component / Board title & QC status
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 16px "Fira Sans", sans-serif';
  ctx.fillText(`Component: ${item.title}`, contentX, y + 148);

  ctx.fillStyle = '#475569';
  ctx.font = '600 13px "Fira Sans", sans-serif';
  ctx.fillText(`Status: ${qcStatusText}`, contentX, y + 170);

  // Defect breakdown list for defective boards
  if (isDefect && item.defectSummary.length > 0) {
    const visibleDefects = item.defectSummary.slice(0, MAX_VISIBLE_DEFECT_LINES);
    const hiddenCount = item.defectSummary.length - visibleDefects.length;

    ctx.fillStyle = '#64748b';
    ctx.font = '700 11px "Fira Sans", sans-serif';
    ctx.fillText('DETECTED DAMAGES:', contentX, y + 196);

    let lineY = y + 216;
    visibleDefects.forEach((def) => {
      const countSuffix = def.count > 1 ? ` (×${def.count})` : '';
      ctx.fillStyle = '#b91c1c';
      ctx.font = '600 13px "Fira Sans", sans-serif';
      ctx.fillText(`• ${def.className}${countSuffix}`, contentX + 4, lineY);

      ctx.fillStyle = '#475569';
      ctx.font = '600 12px "Fira Code", monospace';
      const pctText = `${def.confidence}%`;
      const pctW = ctx.measureText(pctText).width;
      ctx.fillText(pctText, rightX - pctW, lineY);

      lineY += 20;
    });

    if (hiddenCount > 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '600 12px "Fira Sans", sans-serif';
      ctx.fillText(`+ ${hiddenCount} more damage type${hiddenCount === 1 ? '' : 's'}`, contentX + 4, lineY);
    }
  }

  // Bottom footer bar & deterministic barcode
  const footerY = y + h - 42;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contentX, footerY - 8);
  ctx.lineTo(rightX, footerY - 8);
  ctx.stroke();

  const seedStr = `${itemId}-${item.title}-${item.totalDefectBoxes}`;
  let barX = rightX - 110;
  const barY = footerY;
  const barH = 26;
  ctx.fillStyle = '#1e293b';
  for (let i = 0; i < 26; i += 1) {
    const code = seedStr.charCodeAt(i % seedStr.length);
    const barW = ((code + i) % 3) + 1;
    if ((code + i) % 2 === 0) {
      ctx.fillRect(barX, barY, barW, barH);
    }
    barX += barW + 2;
    if (barX > rightX - 4) break;
  }

  ctx.fillStyle = '#64748b';
  ctx.font = '600 11px "Fira Code", monospace';
  ctx.fillText(itemId, contentX, footerY + 18);
};

export const downloadComponentLabelSheet = ({
  currentResult,
  resultMeta,
  labelGroups,
  allDetections = [],
}) => {
  const labelItems = labelGroups && labelGroups.length > 0
    ? labelGroups
    : groupDetectionsForLabels(allDetections, currentResult);

  const defectiveCardCount = labelItems.filter((item) => item.isDefect).length;
  const goodCardCount = labelItems.filter((item) => !item.isDefect && !item.isFallback).length;

  // Compute uniform card height tall enough for the card with the most defect lines
  const maxLines = labelItems.reduce((max, item) => {
    const lines = Math.min(MAX_VISIBLE_DEFECT_LINES, item.defectSummary?.length || 0)
      + ((item.defectSummary?.length || 0) > MAX_VISIBLE_DEFECT_LINES ? 1 : 0);
    return Math.max(max, lines);
  }, 0);

  const cardW = 500;
  const cardH = maxLines > 0 ? Math.max(276, 250 + maxLines * 20) : 256;
  const padding = 28;
  const gap = 28;
  const cols = labelItems.length === 1 ? 1 : 2;
  const rows = Math.ceil(labelItems.length / cols);
  const sheetHeaderH = labelItems.length > 1 ? 56 : 0;

  const canvas = document.createElement('canvas');
  canvas.width = padding * 2 + cols * cardW + (cols - 1) * gap;
  canvas.height = padding * 2 + sheetHeaderH + rows * cardH + (rows - 1) * gap;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (sheetHeaderH > 0) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 22px "Fira Sans", sans-serif';
    ctx.fillText(
      `DefectoMCU Label Sheet — ${currentResult.id} (${labelItems.length} Components)`,
      padding,
      padding + 22,
    );
    ctx.fillStyle = '#475569';
    ctx.font = '600 14px "Fira Code", monospace';
    ctx.fillText(
      `Overall: ${resultMeta?.badge || currentResult.status} | Defective: ${defectiveCardCount} | Good: ${goodCardCount} | Time: ${currentResult.timestamp}`,
      padding,
      padding + 44,
    );
  }

  labelItems.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padding + col * (cardW + gap);
    const y = padding + sheetHeaderH + row * (cardH + gap);
    drawLabelCard(ctx, x, y, cardW, cardH, item, idx, labelItems.length, currentResult, resultMeta);
  });

  const link = document.createElement('a');
  link.download = labelItems.length > 1
    ? `${currentResult.id}_labels_${labelItems.length}.png`
    : `${currentResult.id}_label.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();

  return labelItems.length;
};
