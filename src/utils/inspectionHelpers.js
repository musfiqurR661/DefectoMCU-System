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

const toRect = (box = {}) => {
  const x1 = Math.min(100, Math.max(0, parsePercentValue(box.left)));
  const y1 = Math.min(100, Math.max(0, parsePercentValue(box.top)));
  const w = Math.min(100 - x1, Math.max(0, parsePercentValue(box.width)));
  const h = Math.min(100 - y1, Math.max(0, parsePercentValue(box.height)));
  return {
    x1,
    y1,
    x2: x1 + w,
    y2: y1 + h,
    w,
    h,
    cx: x1 + w / 2,
    cy: y1 + h / 2,
    area: w * h,
  };
};

const intersectArea = (a, b) => {
  const ix = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const iy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  return ix * iy;
};

const rectIoU = (a, b) => {
  const inter = intersectArea(a, b);
  const union = a.area + b.area - inter;
  return union > 0 ? inter / union : 0;
};

const containmentRatio = (inner, outer) => {
  if (inner.area <= 0) return 0;
  return intersectArea(inner, outer) / inner.area;
};

const rectGap = (a, b) => {
  const dx = Math.max(0, Math.max(a.x1 - b.x2, b.x1 - a.x2));
  const dy = Math.max(0, Math.max(a.y1 - b.y2, b.y1 - a.y2));
  return Math.hypot(dx, dy);
};

const mergeRects = (a, b) => {
  const x1 = Math.min(a.x1, b.x1);
  const y1 = Math.min(a.y1, b.y1);
  const x2 = Math.max(a.x2, b.x2);
  const y2 = Math.max(a.y2, b.y2);
  const w = x2 - x1;
  const h = y2 - y1;
  return { x1, y1, x2, y2, w, h, cx: x1 + w / 2, cy: y1 + h / 2, area: w * h };
};

const summarizeDefects = (defects) => {
  const byClass = new Map();
  defects.forEach((d) => {
    const existing = byClass.get(d.class);
    if (existing) {
      existing.count += 1;
      existing.confidence = Math.max(existing.confidence, d.confidence);
    } else {
      byClass.set(d.class, {
        className: d.class,
        count: 1,
        confidence: d.confidence,
      });
    }
  });

  return Array.from(byClass.values()).sort((a, b) => b.confidence - a.confidence);
};

const isWholeBoardDefect = (className = '') => className.toLowerCase() === 'board_damage';

/**
 * Groups raw YOLO detections into physical board / component labels so that
 * multiple damages on the same physical board print as ONE combined label,
 * while separate boards in the frame each get their own label.
 */
export const groupDetectionsForLabels = (allDetections = [], currentResult = null) => {
  if (!allDetections || allDetections.length === 0) {
    return [
      {
        title: currentResult?.details || 'No_PCB_Detected',
        confidence: currentResult?.confidence || 0,
        isDefect: false,
        isFallback: true,
        defectSummary: [],
        totalDefectBoxes: 0,
      },
    ];
  }

  const normalized = allDetections.map((det) => ({
    ...det,
    isDefect: det.is_defect ?? det.color !== 'green',
    rect: toRect(det.box),
  }));

  const goodAnchorsRaw = normalized.filter((d) => !d.isDefect);
  const allDefects = normalized.filter((d) => d.isDefect);

  // If the frame contains only defect detections (a single defective component/board
  // with one or multiple damages), combine all of its defects into ONE single label.
  if (goodAnchorsRaw.length === 0 && allDefects.length > 0) {
    const defectSummary = summarizeDefects(allDefects);
    const topDefect = defectSummary[0];
    return [
      {
        title: defectSummary.length === 1 ? topDefect.className : 'Defective Component',
        confidence: topDefect.confidence,
        isDefect: true,
        isFallback: false,
        defectSummary,
        totalDefectBoxes: allDefects.length,
        sortY: 0,
        sortX: 0,
      },
    ];
  }

  const boardDefectAnchorsRaw = allDefects.filter((d) => isWholeBoardDefect(d.class));
  const partDefects = allDefects.filter((d) => !isWholeBoardDefect(d.class));

  // 1. Build physical board anchors by deduplicating overlapping/nearby whole-board boxes
  const boardAnchors = [];
  const addOrMergeAnchor = (det, kind) => {
    const match = boardAnchors.find((anchor) => {
      const iou = rectIoU(anchor.rect, det.rect);
      const containA = containmentRatio(det.rect, anchor.rect);
      const containB = containmentRatio(anchor.rect, det.rect);
      const sameDefectBoard = kind === 'defect' && anchor.defects.length > 0 && rectGap(anchor.rect, det.rect) <= 12;
      return iou >= 0.25 || containA >= 0.5 || containB >= 0.5 || sameDefectBoard;
    });

    if (match) {
      match.rect = mergeRects(match.rect, det.rect);
      if (kind === 'defect') {
        match.defects.push(det);
      } else {
        match.goodBoards.push(det);
      }
      return;
    }

    boardAnchors.push({
      rect: det.rect,
      goodBoards: kind === 'good' ? [det] : [],
      defects: kind === 'defect' ? [det] : [],
    });
  };

  boardDefectAnchorsRaw.forEach((d) => addOrMergeAnchor(d, 'defect'));
  goodAnchorsRaw.forEach((d) => addOrMergeAnchor(d, 'good'));

  const defectAnchors = boardAnchors.filter((a) => a.defects.length > 0);

  // 2. Attach component-level defects to their enclosing/nearest physical board anchor
  const unassignedPartDefects = [];
  partDefects.forEach((det) => {
    let bestAnchor = null;
    let bestScore = -Infinity;

    boardAnchors.forEach((anchor) => {
      const contain = containmentRatio(det.rect, anchor.rect);
      const centerInside = (
        det.rect.cx >= anchor.rect.x1
        && det.rect.cx <= anchor.rect.x2
        && det.rect.cy >= anchor.rect.y1
        && det.rect.cy <= anchor.rect.y2
      );
      const hasBoardDamage = anchor.defects.length > 0;
      const gap = rectGap(det.rect, anchor.rect);

      // Strict containment for Good_* anchors so separate nearby boards stay distinct;
      // generous margin for Board_Damage anchors (or attach directly when only 1 defective board anchor exists).
      const qualifies = hasBoardDamage
        ? (contain >= 0.2 || centerInside || gap <= 22 || defectAnchors.length === 1)
        : (contain >= 0.45 || centerInside);

      if (qualifies) {
        const score = contain + (centerInside ? 2 : 0) + (hasBoardDamage ? 0.5 : 0) - gap * 0.02;
        if (score > bestScore) {
          bestScore = score;
          bestAnchor = anchor;
        }
      }
    });

    if (bestAnchor) {
      bestAnchor.defects.push(det);
    } else {
      unassignedPartDefects.push(det);
    }
  });

  // 3. Spatially cluster any remaining unassigned component defects into physical boards
  const defectClusters = [];
  if (unassignedPartDefects.length > 0) {
    const avgAnchorDim = boardAnchors.length > 0
      ? boardAnchors.reduce((acc, a) => acc + Math.max(a.rect.w, a.rect.h), 0) / boardAnchors.length
      : null;

    const visited = new Array(unassignedPartDefects.length).fill(false);

    for (let i = 0; i < unassignedPartDefects.length; i += 1) {
      if (visited[i]) continue;
      visited[i] = true;
      const queue = [i];
      const members = [unassignedPartDefects[i]];

      while (queue.length > 0) {
        const currIdx = queue.shift();
        const curr = unassignedPartDefects[currIdx];

        for (let j = 0; j < unassignedPartDefects.length; j += 1) {
          if (visited[j]) continue;
          const other = unassignedPartDefects[j];
          const gap = rectGap(curr.rect, other.rect);
          const maxBoxDim = Math.max(curr.rect.w, curr.rect.h, other.rect.w, other.rect.h);
          const threshold = avgAnchorDim !== null
            ? Math.max(18, avgAnchorDim * 0.85)
            : Math.max(18, maxBoxDim * 2.5);

          if (gap <= threshold) {
            visited[j] = true;
            queue.push(j);
            members.push(other);
          }
        }
      }

      defectClusters.push({
        rect: members.reduce((acc, m) => (acc ? mergeRects(acc, m.rect) : m.rect), null),
        goodBoards: [],
        defects: members,
      });
    }
  }

  // 4. Convert each physical board group into a single printable label item
  const allGroups = [...boardAnchors, ...defectClusters].map((group) => {
    const hasDefects = group.defects.length > 0;
    const sortedGood = [...group.goodBoards].sort((a, b) => b.confidence - a.confidence);

    if (hasDefects) {
      const defectSummary = summarizeDefects(group.defects);
      const topDefect = defectSummary[0];
      const boardName = sortedGood[0]?.class
        ? sortedGood[0].class.replace(/^Good_/i, '')
        : defectSummary.length === 1
          ? topDefect.className
          : 'Defective Board';

      return {
        title: boardName,
        confidence: topDefect.confidence,
        isDefect: true,
        isFallback: false,
        defectSummary,
        totalDefectBoxes: group.defects.length,
        sortY: group.rect.y1,
        sortX: group.rect.x1,
      };
    }

    const topGood = sortedGood[0];
    return {
      title: topGood.class,
      confidence: topGood.confidence,
      isDefect: false,
      isFallback: false,
      defectSummary: [],
      totalDefectBoxes: 0,
      sortY: group.rect.y1,
      sortX: group.rect.x1,
    };
  });

  // Order defective board labels first, then good board labels (top-to-bottom, left-to-right within each)
  allGroups.sort((a, b) => {
    if (a.isDefect !== b.isDefect) return a.isDefect ? -1 : 1;
    if (Math.abs(a.sortY - b.sortY) > 10) return a.sortY - b.sortY;
    return a.sortX - b.sortX;
  });

  return allGroups;
};
