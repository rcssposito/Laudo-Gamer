import type {
  AttributeKey,
  AttributeScore,
  ExportFormat,
  InsufferabilityResult,
  LaudoResult,
} from '../types/laudo';

const COLORS = {
  desk: '#E5DCCB',
  paper: '#FAF6EE',
  paperAlt: '#F3EBD9',
  border: '#D3C7B2',
  borderStrong: '#B2A389',
  ink: '#1E1B18',
  inkMuted: '#5C544B',
  crimson: '#A81C1C',
  crimsonRisk: '#B91C1C',
  amberRisk: '#C27803',
  greenRisk: '#15803D',
  crimsonSoft: 'rgba(168, 28, 28, 0.07)',
  amberBorder: '#D97706',
};

const RADAR_SHORT_LABELS: Record<AttributeKey, string> = {
  masoquismo: 'Masoq.',
  pretensao: 'Pretensão',
  nostalgia: 'Nostalgia',
  socializacao: 'Social.',
  emocional: 'Emocional',
  financeiro: 'Financ.',
  validacao: 'Validação',
  protagonista: 'Protag.',
};

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        // Single long word fallback
        lines.push(word);
        current = '';
      }
      if (lines.length === maxLines) {
        break;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(' ');
    if (joined.length < text.trim().length) {
      let last = lines[maxLines - 1];
      while (last.length > 4 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }

  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  ctx.save();
  ctx.strokeStyle = COLORS.borderStrong;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawRubberStamp(
  ctx: CanvasRenderingContext2D,
  label: string,
  cx: number,
  cy: number,
  angleDeg: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);

  ctx.font = '700 22px "IBM Plex Mono", monospace';
  const textWidth = ctx.measureText(label).width;
  const padX = 24;
  const boxW = Math.max(220, textWidth + padX * 2);
  const boxH = 58;

  ctx.fillStyle = COLORS.crimsonSoft;
  ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);

  ctx.strokeStyle = COLORS.crimson;
  ctx.lineWidth = 4;
  ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

  ctx.lineWidth = 1.5;
  ctx.strokeRect(-boxW / 2 + 6, -boxH / 2 + 6, boxW - 12, boxH - 12);

  ctx.fillStyle = COLORS.crimson;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);

  ctx.restore();
}

function getBarColor(key: string, score: number): string {
  if (key === 'socializacao' || key === 'financeiro') {
    if (score <= 35) return COLORS.crimsonRisk;
    if (score <= 60) return COLORS.amberRisk;
    return COLORS.greenRisk;
  }
  if (score >= 75) return COLORS.crimsonRisk;
  if (score >= 45) return COLORS.amberRisk;
  return COLORS.greenRisk;
}

function drawHairlineBars(
  ctx: CanvasRenderingContext2D,
  attributes: AttributeScore[],
  x: number,
  y: number,
  w: number,
  rowHeight: number,
  compact: boolean,
): number {
  const totalBarsH = attributes.length * rowHeight;

  // Vertical dashed ruler ticks at 25%, 50%, 75%, 100%
  ctx.save();
  ctx.strokeStyle = 'rgba(178, 163, 137, 0.55)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  for (const pct of [25, 50, 75, 100]) {
    const tx = x + (w * pct) / 100;
    ctx.beginPath();
    ctx.moveTo(tx, y + 4);
    ctx.lineTo(tx, y + totalBarsH - 4);
    ctx.stroke();
  }
  ctx.restore();

  attributes.forEach((attr, index) => {
    const ry = y + index * rowHeight;
    const color = getBarColor(attr.key, attr.score);

    ctx.fillStyle = COLORS.ink;
    ctx.font = compact ? '600 15px "IBM Plex Sans", sans-serif' : '600 18px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(compact ? attr.shortLabel : attr.label, x, ry);

    ctx.fillStyle = color;
    ctx.font = compact ? '700 15px "IBM Plex Mono", monospace' : '700 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${attr.score}%`, x + w, ry);
    ctx.textAlign = 'left';

    const trackY = ry + (compact ? 22 : 27);
    const trackH = compact ? 4 : 5;
    ctx.fillStyle = '#DDD3C0';
    drawRoundedRect(ctx, x, trackY, w, trackH, trackH / 2);
    ctx.fill();

    const fillW = Math.max(4, (w * attr.score) / 100);
    ctx.fillStyle = color;
    drawRoundedRect(ctx, x, trackY, fillW, trackH, trackH / 2);
    ctx.fill();

    // Small circular instrument tip
    ctx.beginPath();
    ctx.arc(x + fillW, trackY + trackH / 2, compact ? 3.5 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = COLORS.paper;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  // Scale footer
  const scaleY = y + totalBarsH + 2;
  ctx.fillStyle = COLORS.inkMuted;
  ctx.font = '600 11px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'top';
  for (const pct of [0, 25, 50, 75, 100]) {
    ctx.textAlign = pct === 0 ? 'left' : pct === 100 ? 'right' : 'center';
    ctx.fillText(`${pct}%`, x + (w * pct) / 100, scaleY);
  }
  ctx.textAlign = 'left';

  return totalBarsH + 20;
}

function drawCanvasRadar(
  ctx: CanvasRenderingContext2D,
  attributes: AttributeScore[],
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
): void {
  ctx.fillStyle = COLORS.paperAlt;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 6);
  ctx.fill();
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 13px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('RADAR PSICOMÉTRICO', boxX + boxW / 2, boxY + 12);

  const count = attributes.length;
  const cx = boxX + boxW / 2;
  const cy = boxY + boxH / 2 + 12;
  const radius = Math.min(boxW, boxH) * 0.27;

  const pt = (idx: number, pct: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const r = (radius * pct) / 100;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      angle,
    };
  };

  // Concentric octagons
  for (const ring of [25, 50, 75, 100]) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const p = pt(i, ring);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    if (ring === 100) {
      ctx.fillStyle = 'rgba(250, 246, 238, 0.6)';
      ctx.fill();
      ctx.strokeStyle = COLORS.borderStrong;
      ctx.lineWidth = 1.2;
    } else {
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = COLORS.border;
      ctx.lineWidth = 1;
    }
    ctx.stroke();
    ctx.restore();
  }

  // Radial spokes
  ctx.save();
  ctx.strokeStyle = '#C9BCA4';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 3]);
  for (let i = 0; i < count; i++) {
    const end = pt(i, 100);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }
  ctx.restore();

  // Data polygon
  ctx.beginPath();
  attributes.forEach((attr, idx) => {
    const p = pt(idx, attr.score);
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(168, 28, 28, 0.18)';
  ctx.fill();
  ctx.strokeStyle = COLORS.crimson;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Vertex dots & axis labels
  attributes.forEach((attr, idx) => {
    const p = pt(idx, attr.score);
    const color = getBarColor(attr.key, attr.score);

    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = COLORS.paper;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const lr = radius + 16;
    const lx = cx + cos * lr;
    const ly = cy + sin * lr;

    ctx.textAlign = cos > 0.25 ? 'left' : cos < -0.25 ? 'right' : 'center';
    ctx.textBaseline = sin > 0.5 ? 'top' : sin < -0.5 ? 'bottom' : 'middle';
    ctx.fillStyle = COLORS.ink;
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(RADAR_SHORT_LABELS[attr.key], lx, ly);
  });

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
}

function drawCanvasInsufferabilityGauge(
  ctx: CanvasRenderingContext2D,
  insufferability: InsufferabilityResult,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
): void {
  ctx.fillStyle = COLORS.paperAlt;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 6);
  ctx.fill();
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const cx = boxX + boxW / 2;
  ctx.fillStyle = COLORS.inkMuted;
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('ÍNDICE DE INSUPORTABILIDADE', cx, boxY + 12);

  const gaugeCy = boxY + boxH - 42;
  const innerR = Math.min(boxW * 0.31, boxH * 0.44);
  const outerR = innerR + 17;
  const segmentsTotal = 32;
  const stepRad = Math.PI / segmentsTotal;
  const gapRad = 0.016;

  // End caps
  const capRadius = (outerR - innerR) / 2;
  const midR = (innerR + outerR) / 2;
  ctx.fillStyle = '#C5B9A3';
  ctx.beginPath();
  ctx.arc(cx - midR, gaugeCy, capRadius, 0, Math.PI * 2);
  ctx.arc(cx + midR, gaugeCy, capRadius, 0, Math.PI * 2);
  ctx.fill();

  for (let idx = 0; idx < segmentsTotal; idx++) {
    const startAngle = -Math.PI + idx * stepRad + gapRad / 2;
    const endAngle = -Math.PI + (idx + 1) * stepRad - gapRad / 2;
    const frac = (idx + 0.5) / segmentsTotal;
    ctx.fillStyle =
      frac < 0.25
        ? '#6B8566'
        : frac < 0.55
          ? '#B89242'
          : frac < 0.8
            ? '#B8602B'
            : '#A81C1C';
    ctx.beginPath();
    ctx.arc(cx, gaugeCy, outerR, startAngle, endAngle, false);
    ctx.arc(cx, gaugeCy, innerR, endAngle, startAngle, true);
    ctx.closePath();
    ctx.fill();
  }

  // Score & classification inside arc
  const score = Math.max(0, Math.min(100, insufferability.score));
  ctx.fillStyle = COLORS.ink;
  ctx.font = '800 32px "Fraunces", Georgia, serif';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${score}%`, cx, gaugeCy - 26);

  ctx.fillStyle =
    score >= 80 ? COLORS.crimson : score >= 40 ? COLORS.amberRisk : COLORS.greenRisk;
  ctx.font = '700 10.5px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'top';
  const classLines = wrapLines(ctx, insufferability.classification.toUpperCase(), innerR * 1.85, 2);
  classLines.forEach((line, idx) => {
    ctx.fillText(line, cx, gaugeCy - 22 + idx * 12);
  });

  // Analog needle
  const needleRad = -Math.PI + (score / 100) * Math.PI;
  const tipX = cx + Math.cos(needleRad) * (outerR - 4);
  const tipY = gaugeCy + Math.sin(needleRad) * (outerR - 4);
  ctx.save();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, gaugeCy);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, gaugeCy, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.paper;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Bottom scale anchors
  ctx.fillStyle = COLORS.inkMuted;
  ctx.font = '600 10.5px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'top';
  ctx.fillText('Tolerável', cx - midR, gaugeCy + 14);
  ctx.fillText('Insuportável', cx + midR, gaugeCy + 14);

  ctx.textAlign = 'left';
}

export async function renderLaudoCanvas(
  result: LaudoResult,
  format: ExportFormat,
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }

  const width = 1080;
  const height = format === 'story' ? 1920 : 1350;
  const isStory = format === 'story';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Contexto 2D do Canvas indisponível.');
  }

  // 1. Desk backdrop
  ctx.fillStyle = COLORS.desk;
  ctx.fillRect(0, 0, width, height);

  // Subtle desk dots
  ctx.fillStyle = 'rgba(30, 27, 24, 0.045)';
  for (let gx = 20; gx < width; gx += 28) {
    for (let gy = 20; gy < height; gy += 28) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // 2. Main paper sheet
  const margin = 40;
  const sheetX = margin;
  const sheetY = margin;
  const sheetW = width - margin * 2;
  const sheetH = height - margin * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(30, 27, 24, 0.22)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = COLORS.paper;
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 8);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = COLORS.borderStrong;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 8);
  ctx.stroke();

  // Inner editorial frame
  const padX = 52;
  const innerX = sheetX + padX;
  const innerW = sheetW - padX * 2;
  let y = sheetY + (isStory ? 54 : 42);

  // 3. Letterhead
  ctx.fillStyle = COLORS.crimson;
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('IBNTIP - INSTITUTO BRASILEIRO QUE NÃO TE INTERESSA, PALHAÇO', innerX, y);

  y += 28;
  ctx.fillStyle = COLORS.ink;
  ctx.font = '800 34px "Fraunces", Georgia, serif';
  ctx.fillText('LAUDO PSIQUIÁTRICO GAMER', innerX, y);

  ctx.fillStyle = COLORS.inkMuted;
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`PROTOCOLO ${result.protocolId}`, innerX + innerW, y + 8);
  ctx.textAlign = 'left';

  y += 48;
  ctx.fillStyle = COLORS.inkMuted;
  ctx.font = '500 19px "IBM Plex Mono", monospace';
  const headerMeta = `PACIENTE: ${result.patientName.toUpperCase()}   •   DATA: ${result.issuedAt}`;
  const headerLines = wrapLines(ctx, headerMeta, innerW - 250, 2);
  headerLines.forEach((line, idx) => {
    ctx.fillText(line, innerX, y + idx * 24);
  });

  // Exposure pill row
  const exposureY = y + headerLines.length * 24 + 8;
  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillStyle = COLORS.ink;
  const subLabel =
    result.totalSubTouched > 0 ? ` • +${result.totalSubTouched} títulos` : '';
  ctx.fillText(
    `EXPOSIÇÃO: ${result.totalTouched}/${result.totalGames} (${result.counts.played}J · ${result.counts.beaten}Z · ${result.counts.completed}P)${subLabel}`,
    innerX,
    exposureY,
  );

  // Rotated crimson rubber stamp
  drawRubberStamp(ctx, result.clinicalStamp, innerX + innerW - 142, y + 28, -4.5);

  y = exposureY + 38;
  drawDashedLine(ctx, innerX, y, innerX + innerW, y);
  y += isStory ? 28 : 22;

  // 4. Primary Archetype Diagnosis + Insufferability Gauge
  const diagStartY = y;
  const diagColW = 580;
  const diagGap = 26;
  const gaugeW = innerW - diagColW - diagGap;
  const gaugeH = isStory ? 184 : 168;

  ctx.fillStyle = COLORS.crimson;
  ctx.font = '700 17px "IBM Plex Mono", monospace';
  ctx.fillText(result.primaryArchetype.cidCode.toUpperCase(), innerX, y);
  y += 26;

  ctx.fillStyle = COLORS.ink;
  ctx.font = isStory ? '800 50px "Fraunces", Georgia, serif' : '800 42px "Fraunces", Georgia, serif';
  const archLines = wrapLines(ctx, result.primaryArchetype.name, diagColW, 2);
  archLines.forEach((line, idx) => {
    ctx.fillText(line, innerX, y + idx * (isStory ? 54 : 46));
  });
  y += archLines.length * (isStory ? 54 : 46) + 6;

  ctx.fillStyle = COLORS.inkMuted;
  ctx.font = 'italic 600 24px "Fraunces", Georgia, serif';
  const tagLines = wrapLines(ctx, `"${result.primaryArchetype.tagline}"`, diagColW, 2);
  tagLines.forEach((line, idx) => {
    ctx.fillText(line, innerX, y + idx * 30);
  });
  y += tagLines.length * 30 + 10;

  if (result.secondaryArchetype) {
    ctx.fillStyle = COLORS.ink;
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    const secLines = wrapLines(
      ctx,
      `COMORBIDADE ASSOCIADA: ${result.secondaryArchetype.name.toUpperCase()}`,
      diagColW,
      2,
    );
    secLines.forEach((line, idx) => {
      ctx.fillText(line, innerX, y + idx * 20);
    });
    y += secLines.length * 20 + 6;
  }

  ctx.fillStyle = COLORS.crimson;
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  const eraLines = wrapLines(
    ctx,
    `ANO MENTAL: ${result.mentalYear.year} — ${result.mentalYear.eraLabel.toUpperCase()}`,
    diagColW,
    2,
  );
  eraLines.forEach((line, idx) => {
    ctx.fillText(line, innerX, y + idx * 19);
  });
  y += eraLines.length * 19 + 4;

  drawCanvasInsufferabilityGauge(
    ctx,
    result.insufferability,
    innerX + diagColW + diagGap,
    diagStartY,
    gaugeW,
    gaugeH,
  );

  y = Math.max(y, diagStartY + gaugeH) + 12;
  drawDashedLine(ctx, innerX, y, innerX + innerW, y);
  y += isStory ? 26 : 18;

  // 5. 8 Clinical Indicators (Unified hairline bar chart + Card radar)
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('QUADRO SINTOMÁTICO (ESCALA COMPARATIVA 0–100%)', innerX, y);
  y += isStory ? 32 : 26;

  if (isStory) {
    const barsHeight = drawHairlineBars(ctx, result.attributes, innerX, y, innerW, 46, false);
    y += barsHeight + 16;
  } else {
    const barColW = Math.round(innerW * 0.56);
    const gap = 26;
    const radarW = innerW - barColW - gap;
    const barsHeight = drawHairlineBars(ctx, result.attributes, innerX, y, barColW, 36, true);
    drawCanvasRadar(ctx, result.attributes, innerX + barColW + gap, y, radarW, barsHeight);
    y += barsHeight + 14;
  }

  drawDashedLine(ctx, innerX, y, innerX + innerW, y);
  y += isStory ? 24 : 16;

  // 6. Unlocked Secret Combos
  const maxCombos = isStory ? 3 : 2;
  const visibleCombos = result.unlockedCombos.slice(0, maxCombos);

  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  const comboHeader =
    result.unlockedCombos.length > 0
      ? `COMORBIDADES DESBLOQUEADAS (${result.unlockedCombos.length})`
      : 'COMORBIDADES DETECTADAS';
  ctx.fillText(comboHeader, innerX, y);
  y += isStory ? 32 : 26;

  if (visibleCombos.length === 0) {
    ctx.fillStyle = COLORS.paperAlt;
    drawRoundedRect(ctx, innerX, y, innerW, 64, 6);
    ctx.fill();
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = COLORS.inkMuted;
    ctx.font = '500 19px "IBM Plex Sans", sans-serif';
    ctx.fillText(
      'Nenhuma combinação secreta ativada ainda — ou o paciente omitiu os piores vícios.',
      innerX + 18,
      y + 21,
    );
    y += 80;
  } else {
    const cardH = isStory ? 84 : 70;
    const gap = isStory ? 14 : 10;
    for (const combo of visibleCombos) {
      ctx.fillStyle = COLORS.paperAlt;
      drawRoundedRect(ctx, innerX, y, innerW, cardH, 6);
      ctx.fill();
      ctx.strokeStyle = combo.severity === 'critico' ? COLORS.crimson : COLORS.borderStrong;
      ctx.lineWidth = combo.severity === 'critico' ? 2 : 1.5;
      ctx.stroke();

      // Left accent stripe
      ctx.fillStyle =
        combo.severity === 'critico'
          ? COLORS.crimson
          : combo.severity === 'grave'
            ? COLORS.amberBorder
            : COLORS.inkMuted;
      ctx.fillRect(innerX, y, 7, cardH);

      ctx.fillStyle = COLORS.ink;
      ctx.font = '700 20px "IBM Plex Sans", sans-serif';
      ctx.fillText(combo.title, innerX + 20, y + (isStory ? 13 : 10));

      ctx.fillStyle = COLORS.crimson;
      ctx.font = '700 14px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(combo.severity.toUpperCase(), innerX + innerW - 16, y + (isStory ? 16 : 12));
      ctx.textAlign = 'left';

      ctx.fillStyle = COLORS.inkMuted;
      ctx.font = '400 17px "IBM Plex Sans", sans-serif';
      const descLines = wrapLines(ctx, combo.description, innerW - 40, 2);
      descLines.forEach((line, i) => {
        ctx.fillText(line, innerX + 20, y + (isStory ? 40 : 34) + i * 20);
      });

      y += cardH + gap;
    }

    if (result.unlockedCombos.length > maxCombos) {
      ctx.fillStyle = COLORS.inkMuted;
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.fillText(
        `+ ${result.unlockedCombos.length - maxCombos} outra(s) comorbidade(s) registrada(s) no prontuário completo`,
        innerX,
        y,
      );
      y += 28;
    }
  }

  // 7. Parecer + Rx Prescription Box (Story gets both full; Card keeps Rx prominent)
  if (isStory) {
    y += 8;
    drawDashedLine(ctx, innerX, y, innerX + innerW, y);
    y += 26;

    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 18px "IBM Plex Mono", monospace';
    ctx.fillText('PARECER TÉCNICO DO PERITO', innerX, y);
    y += 30;

    ctx.fillStyle = COLORS.ink;
    ctx.font = '400 21px "IBM Plex Sans", sans-serif';
    const fullPar = result.diagnosisParagraphs.slice(0, 2).join(' ');
    const parLines = wrapLines(ctx, fullPar, innerW, 5);
    parLines.forEach((line, i) => {
      ctx.fillText(line, innerX, y + i * 30);
    });
    y += parLines.length * 30 + 22;
  } else {
    y += 6;
  }

  // Rx Box anchored comfortably above footer
  const footerReserve = 96;
  const rxBoxH = isStory ? 168 : 132;
  const rxBoxY = Math.min(y, sheetY + sheetH - footerReserve - rxBoxH - 14);

  ctx.fillStyle = '#FFFDF8';
  drawRoundedRect(ctx, innerX, rxBoxY, innerW, rxBoxH, 6);
  ctx.fill();
  ctx.strokeStyle = COLORS.crimson;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = COLORS.crimson;
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('Rx / PRESCRIÇÃO TERAPÊUTICA OBRIGATÓRIA', innerX + 20, rxBoxY + 18);

  ctx.fillStyle = COLORS.ink;
  ctx.font = isStory ? '600 22px "Fraunces", Georgia, serif' : '600 20px "Fraunces", Georgia, serif';
  const rxLines = wrapLines(ctx, result.prescription, innerW - 40, 3);
  rxLines.forEach((line, i) => {
    ctx.fillText(line, innerX + 20, rxBoxY + 48 + i * 28);
  });

  // 8. Clinical Footer
  const footerY = sheetY + sheetH - 68;
  drawDashedLine(ctx, innerX, footerY - 16, innerX + innerW, footerY - 16);

  ctx.fillStyle = COLORS.inkMuted;
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText('DR. H. KOJIMA DE TAUBATÉ — CRM-GAMER 00404', innerX, footerY);

  ctx.fillStyle = COLORS.crimson;
  ctx.font = '700 17px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('LAUDO GAMER • SEUS JOGOS SÃO SINTOMAS.', innerX + innerW, footerY);
  ctx.textAlign = 'left';

  return canvas;
}

export async function exportLaudoPngBlob(
  result: LaudoResult,
  format: ExportFormat,
): Promise<Blob> {
  const canvas = await renderLaudoCanvas(result, format);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Falha ao gerar imagem PNG.'));
    }, 'image/png');
  });
}

function buildExportFilename(patientName: string, format: ExportFormat): string {
  const slug =
    patientName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'paciente';
  return `laudo-gamer-${slug}-${format}.png`;
}

export function canSharePngFiles(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    typeof File !== 'undefined'
  );
}

export async function shareLaudoPng(
  result: LaudoResult,
  format: ExportFormat,
): Promise<'shared' | 'aborted'> {
  if (!canSharePngFiles()) {
    throw new Error('Compartilhamento direto de arquivos não suportado neste navegador.');
  }
  const blob = await exportLaudoPngBlob(result, format);
  const filename = buildExportFilename(result.patientName, format);
  const file = new File([blob], filename, { type: 'image/png' });

  if (!navigator.canShare({ files: [file] })) {
    throw new Error('Este navegador não permite compartilhar imagens PNG.');
  }

  try {
    await navigator.share({
      files: [file],
      title: 'Laudo Gamer — Seus jogos são sintomas.',
      text: `${result.primaryArchetype.name} · Índice de Insuportabilidade: ${result.insufferability.score}% (${result.insufferability.classification})`,
    });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'aborted';
    }
    throw err;
  }
}

export async function downloadLaudoPng(
  result: LaudoResult,
  format: ExportFormat,
): Promise<void> {
  const blob = await exportLaudoPngBlob(result, format);
  const url = URL.createObjectURL(blob);
  const filename = buildExportFilename(result.patientName, format);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function copyLaudoPngToClipboard(
  result: LaudoResult,
  format: ExportFormat,
): Promise<void> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('Copiar imagem não é suportado neste navegador.');
  }
  const blob = await exportLaudoPngBlob(result, format);
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
