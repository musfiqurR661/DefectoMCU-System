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
      ? 'Failed QC — Defect Detected'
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
  ctx.font = '700 20px "Fira Sans", sans-serif';
  ctx.fillText('DefectoMCU Inspection Label', contentX, y + 36);

  ctx.fillStyle = '#64748b';
  ctx.font = '700 14px "Fira Code", monospace';
  const counterText = `#${index + 1} / ${total}`;
  const counterWidth = ctx.measureText(counterText).width;
  ctx.fillText(counterText, rightX - counterWidth, y + 35);

  // ID & timestamp
  ctx.fillStyle = '#475569';
  ctx.font = '600 13px "Fira Code", monospace';
  const itemId = total > 1 ? `${currentResult.id}-${index + 1}` : currentResult.id;
  ctx.fillText(`ID: ${itemId}   |   Time: ${currentResult.timestamp}`, contentX, y + 64);

  // Divider line
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, y + 78);
  ctx.lineTo(rightX, y + 78);
  ctx.stroke();

  // Big status badge
  ctx.font = '800 42px "Fira Sans", sans-serif';
  ctx.fillStyle = accentColor;
  ctx.fillText(badgeText, contentX, y + 132);

  // Component details
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 17px "Fira Sans", sans-serif';
  ctx.fillText(`Component: ${item.className}`, contentX, y + 170);

  ctx.fillStyle = '#334155';
  ctx.font = '600 14px "Fira Sans", sans-serif';
  ctx.fillText(`Status: ${qcStatusText}`, contentX, y + 198);
  ctx.fillText(
    isFallback ? 'Detections: 0' : `Confidence: ${item.confidence}%`,
    contentX,
    y + 222,
  );

  // Deterministic barcode visual at bottom-right
  const seedStr = `${itemId}-${item.className}`;
  let barX = rightX - 110;
  const barY = y + 234;
  const barH = 28;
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
  ctx.fillText(itemId, contentX, y + 256);
};

export const downloadComponentLabelSheet = ({
  currentResult,
  resultMeta,
  defectDetections,
  goodDetections,
}) => {
  const orderedDetections = [...defectDetections, ...goodDetections];
  const labelItems = orderedDetections.length > 0
    ? orderedDetections.map((det) => ({
        className: det.class,
        confidence: det.confidence,
        isDefect: det.is_defect ?? det.color !== 'green',
        isFallback: false,
      }))
    : [
        {
          className: currentResult.details || 'No_PCB_Detected',
          confidence: currentResult.confidence || 0,
          isDefect: false,
          isFallback: true,
        },
      ];

  const cardW = 500;
  const cardH = 276;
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
      `Overall: ${resultMeta?.badge || currentResult.status} | Defective: ${defectDetections.length} | Good: ${goodDetections.length} | Time: ${currentResult.timestamp}`,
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
