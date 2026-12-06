import type { InsufferabilityResult } from '../types/laudo';

interface InsufferabilityGaugeProps {
  insufferability: InsufferabilityResult;
}

const SEGMENTS_TOTAL = 36;

function getSegmentColor(fraction: number): string {
  if (fraction < 0.25) return '#6B8566';
  if (fraction < 0.55) return '#B89242';
  if (fraction < 0.8) return '#B8602B';
  return '#A81C1C';
}

function getTierHexColor(score: number): string {
  if (score >= 80) return '#A81C1C';
  if (score >= 40) return '#92400E';
  return '#166534';
}

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy - r * Math.sin(angleRad),
  };
}

function buildWedgePath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startRad: number,
  endRad: number,
): string {
  const p1 = polarToCartesian(cx, cy, outerR, startRad);
  const p2 = polarToCartesian(cx, cy, outerR, endRad);
  const p3 = polarToCartesian(cx, cy, innerR, endRad);
  const p4 = polarToCartesian(cx, cy, innerR, startRad);
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${outerR} ${outerR} 0 0 1 ${p2.x.toFixed(
    2,
  )} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${innerR} ${innerR} 0 0 0 ${p4.x.toFixed(
    2,
  )} ${p4.y.toFixed(2)} Z`;
}

export function InsufferabilityGauge({ insufferability }: InsufferabilityGaugeProps) {
  const { score, classification, summary } = insufferability;
  const cx = 160;
  const cy = 148;
  const innerR = 92;
  const outerR = 114;

  const totalSpan = Math.PI;
  const gapRad = 0.014;
  const stepRad = totalSpan / SEGMENTS_TOTAL;

  const segments = Array.from({ length: SEGMENTS_TOTAL }, (_, idx) => {
    const startRad = Math.PI - idx * stepRad - gapRad / 2;
    const endRad = Math.PI - (idx + 1) * stepRad + gapRad / 2;
    const midFraction = (idx + 0.5) / SEGMENTS_TOTAL;
    return {
      idx,
      path: buildWedgePath(cx, cy, innerR, outerR, startRad, endRad),
      color: getSegmentColor(midFraction),
    };
  });

  const needleAngle = Math.PI * (1 - Math.max(0, Math.min(100, score)) / 100);
  const needleTip = polarToCartesian(cx, cy, outerR - 6, needleAngle);

  return (
    <div className="paper-card-sub rounded-sm p-4 sm:p-5 flex flex-col items-center text-center">
      <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#5C544B]">
        Índice de Insuportabilidade Gamer
      </div>

      <svg
        viewBox="0 0 320 184"
        className="w-full max-w-[300px] mt-1 select-none"
        role="img"
        aria-label={`Índice de Insuportabilidade Gamer: ${score}% — ${classification}`}
      >
        {/* End caps */}
        <circle cx={cx - (innerR + outerR) / 2} cy={cy} r={(outerR - innerR) / 2} fill="#C5B9A3" />
        <circle cx={cx + (innerR + outerR) / 2} cy={cy} r={(outerR - innerR) / 2} fill="#C5B9A3" />

        {/* Segmented clinical scale */}
        {segments.map((seg) => (
          <path key={seg.idx} d={seg.path} fill={seg.color} />
        ))}

        {/* Center score readout */}
        <text
          x={cx}
          y={cy - 44}
          textAnchor="middle"
          className="fill-[#1E1B18] font-extrabold"
          style={{ fontFamily: 'var(--font-display)', fontSize: '42px' }}
        >
          {score}%
        </text>
        <text
          x={cx}
          y={cy - 20}
          textAnchor="middle"
          className="font-mono font-bold uppercase"
          style={{ fontSize: '10.5px', letterSpacing: '0.07em', fill: getTierHexColor(score) }}
        >
          {classification}
        </text>

        {/* Analog pointer needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="#1E1B18"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={6.5} fill="#FAF6EE" stroke="#1E1B18" strokeWidth={2.5} />

        {/* Anchors */}
        <text
          x={cx - 103}
          y={cy + 24}
          textAnchor="middle"
          className="fill-[#5C544B] font-mono font-semibold"
          style={{ fontSize: '11px' }}
        >
          Tolerável
        </text>
        <text
          x={cx + 103}
          y={cy + 24}
          textAnchor="middle"
          className="fill-[#5C544B] font-mono font-semibold"
          style={{ fontSize: '11px' }}
        >
          Insuportável
        </text>
      </svg>

      <p className="mt-1 pt-2.5 border-t border-dashed border-[#D3C7B2] text-xs italic text-[#5C544B] leading-relaxed">
        {summary}
      </p>
    </div>
  );
}
