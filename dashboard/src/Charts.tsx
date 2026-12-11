import { useEffect, useRef, useState } from "react";
import type { Marker } from "./history";

interface Point {
  t: number;
  v: number | null;
}

interface Props {
  title: string;
  unit: string;
  points: Point[];
  color: string;
  markers: Marker[];
  digits?: number;
  hint?: string;
}

const PAD = { l: 34, r: 10, t: 8, b: 20 };

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 300, h: 120 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize({ w: Math.max(80, width), h: Math.max(60, height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

const niceMax = (v: number) => {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
};

/** A small live line chart. x = simulation minutes, y starts at 0. */
export function LineChart({ title, unit, points, color, markers, digits = 0, hint }: Props) {
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const valid = points.filter((p): p is { t: number; v: number } => p.v != null);
  const last = valid.length ? valid[valid.length - 1].v : null;
  const tMax = Math.max(300, points.length ? points[points.length - 1].t : 0);
  const yMax = niceMax(Math.max(1, ...valid.map((p) => p.v)) * 1.1);
  const iw = w - PAD.l - PAD.r;
  const ih = h - PAD.t - PAD.b;
  const x = (t: number) => PAD.l + (t / tMax) * iw;
  const y = (v: number) => PAD.t + ih - (v / yMax) * ih;
  const line = valid.map((p) => `${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
  const area = valid.length > 1
    ? `${x(valid[0].t)},${y(0)} ${line} ${x(valid[valid.length - 1].t)},${y(0)}`
    : "";
  const stepMin = tMax > 2400 ? 10 : tMax > 900 ? 5 : tMax > 400 ? 2 : 1;
  const xTicks: number[] = [];
  for (let m = 0; m * 60 <= tMax; m += stepMin) xTicks.push(m * 60);
  const yTicks = [0, yMax / 2, yMax];

  return (
    <div className="chart-card">
      <div className="chart-head">
        <span className="chart-title">{title}</span>
        <span className="chart-value" style={{ color }}>
          {last != null ? last.toFixed(digits) : "–"} <small>{unit}</small>
        </span>
      </div>
      {hint && <div className="chart-hint">{hint}</div>}
      <div className="chart-body" ref={ref}>
        <svg width={w} height={h} role="img" aria-label={`${title} over time`}>
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={w - PAD.r} y1={y(v)} y2={y(v)} className="grid" />
              <text x={PAD.l - 5} y={y(v) + 3} className="tick" textAnchor="end">
                {v >= 100 ? Math.round(v) : +v.toFixed(1)}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={t} x={x(t)} y={h - 5} className="tick" textAnchor="middle">{t / 60}m</text>
          ))}
          {markers.map((m, i) => (
            <g key={i}>
              <line x1={x(m.t)} x2={x(m.t)} y1={PAD.t} y2={PAD.t + ih} className={`marker ${m.tone}`}>
                <title>{m.label}</title>
              </line>
            </g>
          ))}
          {area && <polygon points={area} fill={color} opacity={0.14} />}
          {line && <polyline points={line} fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />}
          {valid.length > 0 && (
            <circle cx={x(valid[valid.length - 1].t)} cy={y(valid[valid.length - 1].v)} r={3.5} fill={color} />
          )}
        </svg>
      </div>
    </div>
  );
}
