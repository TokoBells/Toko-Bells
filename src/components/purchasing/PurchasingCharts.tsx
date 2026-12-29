import { useState } from 'react';
import { MonthlyChartPoint, formatRupiah } from '../../data/purchasingTypes';

/**
 * Generates a smooth cubic Bezier SVG path through the given points
 * so the chart closely mirrors the smooth curved area chart in AdminLTE 4.
 */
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

interface PurchaseAreaChartProps {
  data: MonthlyChartPoint[];
}

export function PurchaseAreaChart({ data }: PurchaseAreaChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 680;
  const height = 260;
  const padL = 62;
  const padR = 22;
  const padT = 20;
  const padB = 34;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxRaw = Math.max(
    ...data.map((d) => Math.max(d.poValue, d.receiptValue)),
    10_000_000
  );
  // Round up cleanly to nearest 10jt
  const maxVal = Math.ceil(maxRaw / 10_000_000) * 10_000_000;

  const xAt = (idx: number) =>
    data.length <= 1
      ? padL + chartW / 2
      : padL + (idx / (data.length - 1)) * chartW;
  const yAt = (val: number) => padT + chartH - (Math.max(0, val) / maxVal) * chartH;

  const poPoints = data.map((d, idx) => ({ x: xAt(idx), y: yAt(d.poValue) }));
  const recPoints = data.map((d, idx) => ({ x: xAt(idx), y: yAt(d.receiptValue) }));

  const poLine = buildSmoothPath(poPoints);
  const recLine = buildSmoothPath(recPoints);
  const baseLineY = padT + chartH;

  const poArea =
    poPoints.length > 0
      ? `${poLine} L ${poPoints[poPoints.length - 1].x} ${baseLineY} L ${poPoints[0].x} ${baseLineY} Z`
      : '';
  const recArea =
    recPoints.length > 0
      ? `${recLine} L ${recPoints[recPoints.length - 1].x} ${baseLineY} L ${recPoints[0].x} ${baseLineY} Z`
      : '';

  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <div className="flex flex-wrap items-center justify-end gap-4 mb-2 text-xs text-[#495057]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 rounded bg-[#0d6efd]" aria-hidden="true" />
          Pesanan Pembelian (P.O)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 rounded bg-[#198754]" aria-hidden="true" />
          Penerimaan Barang
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block"
        role="img"
        aria-label="Grafik pembelian dan penerimaan barang per bulan"
      >
        <defs>
          <linearGradient id="poAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d6efd" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0d6efd" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="recAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#20c997" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#20c997" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & Y labels */}
        {ticks.map((ratio) => {
          const y = padT + chartH - ratio * chartH;
          const v = maxVal * ratio;
          const label = v === 0 ? '0' : `${Math.round(v / 1_000_000)} jt`;
          return (
            <g key={ratio}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#e9ecef"
                strokeWidth="1"
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#6c757d"
                className="tabular-nums"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Area fills */}
        <path d={recArea} fill="url(#recAreaGrad)" />
        <path d={poArea} fill="url(#poAreaGrad)" />

        {/* Smooth curves */}
        <path
          d={recLine}
          fill="none"
          stroke="#198754"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d={poLine}
          fill="none"
          stroke="#0d6efd"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Hover guide line */}
        {hoveredIdx !== null && (
          <line
            x1={xAt(hoveredIdx)}
            y1={padT}
            x2={xAt(hoveredIdx)}
            y2={baseLineY}
            stroke="#adb5bd"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {/* Interactive points & X labels */}
        {data.map((pt, idx) => {
          const x = xAt(idx);
          const isHov = hoveredIdx === idx;
          return (
            <g
              key={pt.key}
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
              <circle
                cx={x}
                cy={yAt(pt.receiptValue)}
                r={isHov ? 5 : 3.2}
                fill="#198754"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle
                cx={x}
                cy={yAt(pt.poValue)}
                r={isHov ? 5 : 3.2}
                fill="#0d6efd"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                fontSize="11"
                fill={isHov ? '#212529' : '#6c757d'}
                fontWeight={isHov ? '600' : '400'}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#f8f9fa] border border-[#e9ecef] text-xs">
          <span className="font-semibold text-[#212529]">{hovered.label}</span>
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span className="text-[#0d6efd]">
              P.O: <strong>{formatRupiah(hovered.poValue)}</strong>
            </span>
            <span className="text-[#198754]">
              Penerimaan: <strong>{formatRupiah(hovered.receiptValue)}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

interface MiniSparklineProps {
  values: number[];
  label: string;
  valueText: string;
}

export function BlueCardSparkline({ values, label, valueText }: MiniSparklineProps) {
  const max = Math.max(...values, 1);
  const w = 96;
  const h = 34;
  const pts = values.map((v, i) => ({
    x: values.length <= 1 ? w / 2 : (i / (values.length - 1)) * w,
    y: h - 3 - (v / max) * (h - 8),
  }));
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const area = pts.length > 0 ? `${line} L ${w} ${h} L 0 ${h} Z` : '';

  return (
    <div className="flex flex-col items-center text-center">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[96px] h-[34px]" aria-hidden="true">
        <path d={area} fill="rgba(255,255,255,0.22)" />
        <path d={line} fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth="2" />
      </svg>
      <p className="mt-1.5 text-xs font-semibold text-white tabular-nums">{valueText}</p>
      <p className="text-[11px] text-white/80">{label}</p>
    </div>
  );
}
