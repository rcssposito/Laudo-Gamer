import type { AttributeKey, AttributeScore } from '../types/laudo';

interface ClinicalChartsProps {
  attributes: AttributeScore[];
}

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

function getRiskColorHex(attr: AttributeScore): string {
  if (attr.key === 'socializacao' || attr.key === 'financeiro') {
    if (attr.score <= 35) return '#B91C1C';
    if (attr.score <= 60) return '#C27803';
    return '#15803D';
  }
  if (attr.score >= 75) return '#B91C1C';
  if (attr.score >= 45) return '#C27803';
  return '#15803D';
}

export function ClinicalCharts({ attributes }: ClinicalChartsProps) {
  const cx = 180;
  const cy = 155;
  const radius = 82;
  const rings = [25, 50, 75, 100];
  const count = attributes.length;

  const getPoint = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    const r = (radius * pct) / 100;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      angle,
    };
  };

  const dataPoints = attributes.map((attr, idx) => getPoint(idx, attr.score));
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const ariaSummary = attributes.map((a) => `${a.shortLabel}: ${a.score}%`).join(', ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Unified Full-Width Linear Bar Chart (0–100% shared scale) */}
      <div className="lg:col-span-7">
        <div className="relative">
          {/* Subtle vertical scale gridlines */}
          <div
            className="pointer-events-none absolute inset-y-0 inset-x-0"
            aria-hidden="true"
          >
            {[25, 50, 75, 100].map((tick) => (
              <div
                key={tick}
                className="absolute top-0 bottom-5 border-l border-dashed border-[#D3C7B2]/60"
                style={{ left: `${tick}%` }}
              />
            ))}
          </div>

          <div className="relative space-y-3.5">
            {attributes.map((attr) => {
              const color = getRiskColorHex(attr);
              return (
                <div key={attr.key} className="group">
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <span className="text-sm font-medium text-[#1E1B18] leading-snug">
                      {attr.label}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-sm bg-[#EFE8D8] text-[#5C544B]">
                        {attr.severityTag}
                      </span>
                      <span
                        className="font-mono text-sm font-bold w-10 text-right tabular-nums"
                        style={{ color }}
                      >
                        {attr.score}%
                      </span>
                    </div>
                  </div>

                  {/* Sleek full-width hairline bar */}
                  <div className="relative h-[4px] w-full bg-[#DDD3C0] rounded-full">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${attr.score}%`,
                        backgroundColor: color,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full border border-[#FAF6EE] transition-all duration-300"
                      style={{
                        left: `${Math.max(1, attr.score)}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Horizontal scale footer */}
          <div
            className="mt-3 pt-1.5 border-t border-[#D3C7B2] flex items-center justify-between font-mono text-[10px] text-[#5C544B]"
            aria-hidden="true"
          >
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* 8-Axis Clinical Psychometric Radar Chart */}
      <div className="lg:col-span-5 paper-card-sub rounded-sm p-4">
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-dashed border-[#D3C7B2]">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#1E1B18]">
            Radar Psicométrico (8 Eixos)
          </span>
          <span className="font-mono text-[10px] text-[#A81C1C] font-semibold">
            0–100%
          </span>
        </div>

        <svg
          viewBox="0 0 360 310"
          role="img"
          aria-label={`Gráfico radar psicométrico dos 8 indicadores clínicos: ${ariaSummary}`}
          className="w-full max-w-[360px] mx-auto h-auto block select-none"
        >
          {/* Concentric Octagon Rings */}
          {rings.map((ring) => {
            const pts = Array.from({ length: count }, (_, idx) => {
              const p = getPoint(idx, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={ring}
                points={pts}
                fill={ring === 100 ? 'rgba(250, 246, 238, 0.55)' : 'none'}
                stroke="#D3C7B2"
                strokeWidth={ring === 100 ? 1.2 : 0.9}
                strokeDasharray={ring < 100 ? '3 3' : undefined}
              />
            );
          })}

          {/* Radial Axis Spokes */}
          {attributes.map((attr, idx) => {
            const end = getPoint(idx, 100);
            return (
              <line
                key={attr.key}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="#C9BCA4"
                strokeWidth={0.9}
                strokeDasharray="2 3"
              />
            );
          })}

          {/* Ring scale tick labels along vertical axis */}
          {[50, 100].map((ring) => {
            const p = getPoint(0, ring);
            return (
              <text
                key={ring}
                x={p.x + 4}
                y={p.y + 9}
                fontSize="8.5"
                fontFamily="IBM Plex Mono, monospace"
                fill="#8A7E6E"
              >
                {ring}
              </text>
            );
          })}

          {/* Patient Data Polygon */}
          <polygon
            points={polygonPoints}
            fill="rgba(168, 28, 28, 0.16)"
            stroke="#A81C1C"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Vertex Dots */}
          {dataPoints.map((pt, idx) => (
            <circle
              key={attributes[idx].key}
              cx={pt.x}
              cy={pt.y}
              r={3.5}
              fill={getRiskColorHex(attributes[idx])}
              stroke="#FAF6EE"
              strokeWidth="1.2"
            />
          ))}

          {/* Axis Labels + Percentages */}
          {attributes.map((attr, idx) => {
            const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const labelRadius = radius + 22;
            const lx = cx + cos * labelRadius;
            const ly = cy + sin * labelRadius;

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (cos > 0.25) textAnchor = 'start';
            else if (cos < -0.25) textAnchor = 'end';

            const dyBase = sin > 0.5 ? 4 : sin < -0.5 ? -8 : -2;

            return (
              <text
                key={attr.key}
                x={lx}
                y={ly + dyBase}
                textAnchor={textAnchor}
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                fontWeight="600"
                fill="#1E1B18"
              >
                <tspan x={lx}>{RADAR_SHORT_LABELS[attr.key]}</tspan>
                <tspan x={lx} dy="12" fill={getRiskColorHex(attr)} fontWeight="700">
                  {attr.score}%
                </tspan>
              </text>
            );
          })}
        </svg>

        <p className="mt-1 text-center font-mono text-[10px] text-[#5C544B]">
          Polígono expandido = agravamento clínico (exceto Socialização e Finanças, onde baixo = colapso).
        </p>
      </div>
    </div>
  );
}
