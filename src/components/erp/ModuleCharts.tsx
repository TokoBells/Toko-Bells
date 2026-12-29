import { useState } from 'react';

export interface DualChartPoint {
  name: string;
  primary: number;
  secondary?: number;
}

function formatCompact(val: number, currency: boolean): string {
  if (val === 0) return '0';
  if (currency) {
    if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)} jt`;
    if (Math.abs(val) >= 1_000) return `${Math.round(val / 1_000)} rb`;
  }
  return Math.round(val).toLocaleString('id-ID');
}

function formatValue(val: number, currency: boolean): string {
  return currency
    ? `Rp ${Math.round(val).toLocaleString('id-ID')}`
    : Math.round(val).toLocaleString('id-ID');
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function AdminLteAreaChart({
  data,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#0d6efd',
  secondaryColor = '#198754',
  currency = false,
}: {
  data: DualChartPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  currency?: boolean;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const w = 620;
  const h = 230;
  const padL = 62;
  const padR = 20;
  const padT = 16;
  const padB = 30;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const baseY = padT + chartH;

  const maxRaw = Math.max(
    ...data.map((d) => Math.max(Math.abs(d.primary), Math.abs(d.secondary || 0))),
    currency ? 1_000_000 : 10
  );
  const maxVal = maxRaw * 1.15;

  const xAt = (idx: number) =>
    data.length <= 1 ? padL + chartW / 2 : padL + (idx / (data.length - 1)) * chartW;
  const yAt = (val: number) => padT + chartH - (Math.max(0, val) / maxVal) * chartH;

  const pts1 = data.map((d, i) => ({ x: xAt(i), y: yAt(d.primary) }));
  const line1 = buildSmoothPath(pts1);
  const area1 =
    pts1.length > 0 ? `${line1} L ${pts1[pts1.length - 1].x} ${baseY} L ${pts1[0].x} ${baseY} Z` : '';

  const pts2 = secondaryLabel ? data.map((d, i) => ({ x: xAt(i), y: yAt(d.secondary || 0) })) : [];
  const line2 = secondaryLabel ? buildSmoothPath(pts2) : '';
  const area2 =
    pts2.length > 0 ? `${line2} L ${pts2[pts2.length - 1].x} ${baseY} L ${pts2[0].x} ${baseY} Z` : '';

  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;
  const grad1 = `area-g1-${primaryColor.replace('#', '')}`;
  const grad2 = `area-g2-${secondaryColor.replace('#', '')}`;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-end gap-4 mb-2 text-xs text-[#495057]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 rounded" style={{ backgroundColor: primaryColor }} />
          {primaryLabel}
        </span>
        {secondaryLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded" style={{ backgroundColor: secondaryColor }} />
            {secondaryLabel}
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block">
        <defs>
          <linearGradient id={grad1} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id={grad2} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {ticks.map((ratio) => {
          const y = padT + chartH - ratio * chartH;
          return (
            <g key={ratio}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#e9ecef" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#6c757d">
                {formatCompact(maxVal * ratio, currency)}
              </text>
            </g>
          );
        })}

        {secondaryLabel && <path d={area2} fill={`url(#${grad2})`} />}
        <path d={area1} fill={`url(#${grad1})`} />
        {secondaryLabel && (
          <path d={line2} fill="none" stroke={secondaryColor} strokeWidth="2.4" strokeLinecap="round" />
        )}
        <path d={line1} fill="none" stroke={primaryColor} strokeWidth="2.4" strokeLinecap="round" />

        {data.map((d, idx) => {
          const x = xAt(idx);
          const isHov = hoveredIdx === idx;
          return (
            <g
              key={d.name}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={x - chartW / Math.max(data.length * 2, 2)}
                y={padT}
                width={chartW / Math.max(data.length, 1)}
                height={chartH + padB}
                fill="transparent"
              />
              {secondaryLabel && (
                <circle cx={x} cy={yAt(d.secondary || 0)} r={isHov ? 5 : 3} fill={secondaryColor} stroke="#fff" strokeWidth="1.5" />
              )}
              <circle cx={x} cy={yAt(d.primary)} r={isHov ? 5 : 3} fill={primaryColor} stroke="#fff" strokeWidth="1.5" />
              <text x={x} y={h - 8} textAnchor="middle" fontSize="11" fill={isHov ? '#212529' : '#6c757d'} fontWeight={isHov ? '600' : '400'}>
                {d.name}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded bg-[#f8f9fa] border border-[#e9ecef] text-xs">
          <span className="font-semibold text-[#212529]">{hovered.name}</span>
          <div className="flex flex-wrap gap-3 tabular-nums">
            <span style={{ color: primaryColor }}>
              {primaryLabel}: <strong>{formatValue(hovered.primary, currency)}</strong>
            </span>
            {secondaryLabel && (
              <span style={{ color: secondaryColor }}>
                {secondaryLabel}: <strong>{formatValue(hovered.secondary || 0, currency)}</strong>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminLteBarChart({
  data,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#0d6efd',
  secondaryColor = '#dc3545',
  currency = false,
}: {
  data: DualChartPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  currency?: boolean;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const w = 620;
  const h = 230;
  const padL = 62;
  const padR = 20;
  const padT = 16;
  const padB = 30;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const baseY = padT + chartH;

  const maxRaw = Math.max(
    ...data.map((d) => Math.max(Math.abs(d.primary), Math.abs(d.secondary || 0))),
    currency ? 1_000_000 : 10
  );
  const maxVal = maxRaw * 1.15;
  const slotW = chartW / Math.max(data.length, 1);
  const barW = Math.min(34, secondaryLabel ? slotW * 0.34 : slotW * 0.56);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-end gap-4 mb-2 text-xs text-[#495057]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: primaryColor }} />
          {primaryLabel}
        </span>
        {secondaryLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: secondaryColor }} />
            {secondaryLabel}
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block">
        {ticks.map((ratio) => {
          const y = padT + chartH - ratio * chartH;
          return (
            <g key={ratio}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#e9ecef" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#6c757d">
                {formatCompact(maxVal * ratio, currency)}
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const cx = padL + slotW * idx + slotW / 2;
          const h1 = (Math.max(0, d.primary) / maxVal) * chartH;
          const h2 = secondaryLabel ? (Math.max(0, d.secondary || 0) / maxVal) * chartH : 0;
          const isHov = hoveredIdx === idx;
          return (
            <g
              key={d.name}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect x={padL + slotW * idx} y={padT} width={slotW} height={chartH + padB} fill={isHov ? 'rgba(13,110,253,0.04)' : 'transparent'} />
              <rect
                x={secondaryLabel ? cx - barW - 2 : cx - barW / 2}
                y={baseY - h1}
                width={barW}
                height={h1}
                rx="3"
                fill={primaryColor}
                opacity={isHov ? 1 : 0.9}
              />
              {secondaryLabel && (
                <rect
                  x={cx + 2}
                  y={baseY - h2}
                  width={barW}
                  height={h2}
                  rx="3"
                  fill={secondaryColor}
                  opacity={isHov ? 1 : 0.9}
                />
              )}
              <text x={cx} y={h - 8} textAnchor="middle" fontSize="11" fill={isHov ? '#212529' : '#6c757d'} fontWeight={isHov ? '600' : '400'}>
                {d.name}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded bg-[#f8f9fa] border border-[#e9ecef] text-xs">
          <span className="font-semibold text-[#212529]">{hovered.name}</span>
          <div className="flex flex-wrap gap-3 tabular-nums">
            <span style={{ color: primaryColor }}>
              {primaryLabel}: <strong>{formatValue(hovered.primary, currency)}</strong>
            </span>
            {secondaryLabel && (
              <span style={{ color: secondaryColor }}>
                {secondaryLabel}: <strong>{formatValue(hovered.secondary || 0, currency)}</strong>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminLteSummaryCard({
  title,
  items,
}: {
  title: string;
  items: { label: string; value: string | number }[];
}) {
  return (
    <div className="bg-[#0d6efd] text-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
      <div className="px-5 py-3.5 border-b border-white/20">
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <div className="p-5 flex-1 flex flex-col justify-center gap-4">
        {items.map((item, idx) => (
          <div
            key={item.label}
            className={idx < items.length - 1 ? 'border-b border-white/20 pb-3.5' : ''}
          >
            <div className="text-xs text-white/85">{item.label}</div>
            <div className="text-xl font-bold tabular-nums mt-0.5">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

