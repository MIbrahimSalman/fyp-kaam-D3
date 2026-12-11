import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LiveState, Network, Point } from "./types";
import { IconMinus, IconPlus, IconReset, IconTarget } from "./Icons";

// SUMO's y axis points up and SVG's points down, so every point is drawn at (x, -y).
const pt = ([x, y]: Point) => `${x},${-y}`;
const poly = (shape: Point[]) => shape.map(pt).join(" ");

const SIGNAL_CLASS: Record<string, string> = {
  G: "g", g: "g", y: "y", Y: "y", u: "y", r: "r", R: "r",
};

export const CORRIDOR_LABEL: Record<string, string> = {
  REQUESTED: "GREEN REQUESTED",
  SAFE_TRANSITION: "SWITCHING SAFELY",
  ACTIVE_PRIORITY: "GREEN FOR AMBULANCE",
  RECOVERY: "RECOVERING",
};

// Chip width for a corridor label (6 px bold caps, about 4.3 units a character).
const labelW = (st: string) => (CORRIDOR_LABEL[st] ?? st).length * 4.3 + 12;

interface StopBar {
  key: string;
  tls: string;
  index: number;
  a: Point;
  b: Point;
}

/** One bar per signal link, side by side across the stop line of its incoming lane. */
function stopBars(net: Network): StopBar[] {
  const lanes = new Map<string, { width: number; shape: Point[] }>();
  for (const e of net.edges) for (const l of e.lanes) lanes.set(l.id, l);
  const bars: StopBar[] = [];
  for (const t of net.tls) {
    const byLane = new Map<string, number[]>();
    for (const lk of t.links) byLane.set(lk.from_lane, [...(byLane.get(lk.from_lane) ?? []), lk.index]);
    for (const [laneId, idx] of byLane) {
      const lane = lanes.get(laneId);
      if (!lane || lane.shape.length < 2) continue;
      const [x1, y1] = lane.shape[lane.shape.length - 2];
      const [x2, y2] = lane.shape[lane.shape.length - 1];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [dx, dy] = [(x2 - x1) / len, (y2 - y1) / len];
      const [nx, ny] = [dy, -dx]; // right-hand normal
      const w = lane.width;
      const back = 1.2; // just before the stop line
      const [cx, cy] = [x2 - dx * back, y2 - dy * back];
      idx.sort((p, q) => p - q);
      // SUMO numbers a lane's links from right to left.
      idx.forEach((index, k) => {
        const s0 = w / 2 - (k * w) / idx.length - 0.15;
        const s1 = w / 2 - ((k + 1) * w) / idx.length + 0.15;
        bars.push({ key: `${t.id}-${index}`, tls: t.id, index,
          a: [cx + nx * s0, cy + ny * s0], b: [cx + nx * s1, cy + ny * s1] });
      });
    }
  }
  return bars;
}

/** Centre line of an edge: the mean of its lanes when they have the same number of points. */
function centreLines(net: Network): Map<string, Point[]> {
  const out = new Map<string, Point[]>();
  for (const e of net.edges) {
    const shapes = e.lanes.map((l) => l.shape);
    const n = shapes[0]?.length ?? 0;
    if (shapes.every((s) => s.length === n)) {
      out.set(e.id, shapes[0].map((_, i) => [
        shapes.reduce((s, sh) => s + sh[i][0], 0) / shapes.length,
        shapes.reduce((s, sh) => s + sh[i][1], 0) / shapes.length,
      ] as Point));
    } else {
      out.set(e.id, shapes[Math.floor(shapes.length / 2)]);
    }
  }
  return out;
}

interface View {
  cx: number;
  cy: number;
  z: number;
}

interface Props {
  net: Network;
  state: LiveState;
  selectedRoad: string | null;
  selectedTls: string | null;
  onSelectRoad: (edgeId: string | null) => void;
  onSelectTls: (tls: string | null) => void;
}

export function MapView({ net, state, selectedRoad, selectedTls, onSelectRoad, onSelectTls }: Props) {
  const bars = useMemo(() => stopBars(net), [net]);
  const centres = useMemo(() => centreLines(net), [net]);
  const junctions = useMemo(() => new Map(net.junctions.map((j) => [j.id, j])), [net]);
  const tlsJunction = useMemo(() => new Map(net.tls.map((t) => [t.id, junctions.get(t.junction)])), [net, junctions]);

  const [xmin, ymin, xmax, ymax] = net.bounds;
  const pad = 24;
  const W = xmax - xmin + 2 * pad;
  const H = ymax - ymin + 2 * pad;
  const home: View = { cx: (xmin + xmax) / 2, cy: -(ymin + ymax) / 2, z: 1 };
  const [view, setView] = useState<View>(home);
  const [follow, setFollow] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);

  const halting = state.edge_halting ?? {};
  const closed = new Set(state.closed_edges ?? []);
  const amb = state.ambulance;
  const ambActive = !!amb && (amb.status === "ACTIVE" || amb.status === "PENDING");
  const corridor = ambActive && amb ? amb.corridor : {};

  // Follow the ambulance: keep it in the centre at a closer zoom.
  const ambPos = ambActive && amb?.position ? amb.position : null;
  useEffect(() => {
    if (follow && ambPos) setView((v) => ({ cx: ambPos[0], cy: -ambPos[1], z: Math.max(v.z, 2.2) }));
  }, [follow, ambPos?.[0], ambPos?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ambActive) return;
    // Mission over: stop following and show the whole map again.
    setFollow((f) => {
      if (f) setView({ cx: (xmin + xmax) / 2, cy: -(ymin + ymax) / 2, z: 1 });
      return false;
    });
  }, [ambActive]); // eslint-disable-line react-hooks/exhaustive-deps

  const toSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y, k: ctm.a };
  }, []);

  // Wheel zoom around the cursor (non-passive listener so the page does not scroll).
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const p = toSvg(ev.clientX, ev.clientY);
      if (!p) return;
      setView((v) => {
        const z = Math.min(8, Math.max(1, v.z * (ev.deltaY < 0 ? 1.2 : 1 / 1.2)));
        const f = v.z / z;
        return { cx: p.x + (v.cx - p.x) * f, cy: p.y + (v.cy - p.y) * f, z };
      });
      setFollow(false);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [toSvg]);

  const zoomBy = (f: number) => setView((v) => ({ ...v, z: Math.min(8, Math.max(1, v.z * f)) }));
  const vw = W / view.z;
  const vh = H / view.z;
  const viewBox = `${view.cx - vw / 2} ${view.cy - vh / 2} ${vw} ${vh}`;

  // Symbols stay readable when zoomed out: scale them up a little at low zoom.
  const k = Math.max(0.8, 2.1 / Math.sqrt(view.z));
  // Cars are drawn a little larger than life when zoomed out so they stay visible.
  const vk = Math.max(1, Math.min(1.5, 1.5 / Math.sqrt(view.z)));
  const vw2 = 1.25 * Math.min(vk, 1.2);
  const vl = 5.2 * vk;

  // Ambulance route: the part already driven and the part still ahead.
  let ahead = "";
  let behind = "";
  let destPoint: Point | null = null;
  if (amb && amb.route.length) {
    const route = amb.route;
    const destShape = centres.get(route[route.length - 1]);
    destPoint = destShape ? destShape[destShape.length - 1] : null;
    if (ambActive) {
      const cur = amb.edge && !amb.edge.startsWith(":") ? amb.edge : amb.driven[amb.driven.length - 1];
      const i = Math.max(0, route.indexOf(cur ?? ""));
      const pts: Point[] = [];
      if (amb.position) pts.push([amb.position[0], amb.position[1]]);
      const curShape = centres.get(route[i]);
      if (curShape && amb.edge && !amb.edge.startsWith(":")) pts.push(curShape[curShape.length - 1]);
      for (const e of route.slice(i + 1)) pts.push(...(centres.get(e) ?? []));
      if (!amb.position) pts.splice(0, pts.length, ...route.flatMap((e) => centres.get(e) ?? []));
      ahead = poly(pts);
      const done: Point[] = [];
      for (const e of amb.driven.slice(0, -1)) done.push(...(centres.get(e) ?? []));
      const last = amb.driven[amb.driven.length - 1];
      const ls = last ? centres.get(last) : undefined;
      if (ls) done.push(ls[0]);
      if (amb.position && done.length) done.push([amb.position[0], amb.position[1]]);
      behind = poly(done);
    } else {
      behind = poly(amb.driven.flatMap((e) => centres.get(e) ?? []));
    }
  }

  const onPointerDown = (ev: React.PointerEvent) => {
    if (ev.button !== 0) return;
    drag.current = { x: ev.clientX, y: ev.clientY, cx: view.cx, cy: view.cy, moved: false };
  };
  const onPointerMove = (ev: React.PointerEvent) => {
    const d = drag.current;
    const p = toSvg(ev.clientX, ev.clientY);
    if (!d || !p) return;
    const dx = ev.clientX - d.x;
    const dy = ev.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    d.moved = true;
    setFollow(false);
    setView((v) => ({ ...v, cx: d.cx - dx / p.k, cy: d.cy - dy / p.k }));
  };
  const onPointerUp = () => {
    setTimeout(() => (drag.current = null), 0);
  };
  const clickGuard = (fn: () => void) => (ev: React.MouseEvent) => {
    ev.stopPropagation();
    if (drag.current?.moved) return;
    fn();
  };

  return (
    <div className="map-box">
      <svg
        ref={svgRef}
        className={`map ${drag.current?.moved ? "dragging" : ""}`}
        viewBox={viewBox}
        role="img"
        aria-label="Live road network map"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onClick={clickGuard(() => { onSelectRoad(null); onSelectTls(null); })}
      >
        <defs>
          <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="2" height="4" fill="var(--closed)" />
          </pattern>
        </defs>

        {/* junction areas */}
        {net.junctions.map((j) =>
          j.shape.length > 2 ? <polygon key={j.id} points={poly(j.shape)} className="junction" /> : null,
        )}

        {/* roads */}
        {net.edges.map((e) =>
          e.lanes.map((l) => (
            <polyline key={l.id} points={poly(l.shape)} className="lane" strokeWidth={l.width - 0.35} />
          )),
        )}

        {/* queue shading */}
        {net.edges.map((e) => {
          const q = halting[e.id] ?? 0;
          if (q < 3 || closed.has(e.id)) return null;
          return e.lanes.map((l) => (
            <polyline key={`q-${l.id}`} points={poly(l.shape)} className={q >= 8 ? "queue jam" : "queue busy"}
              strokeWidth={l.width - 0.35} />
          ));
        })}

        {/* route already driven, and still ahead */}
        {behind && <polyline points={behind} className="route-done" strokeWidth={2.2 * k} />}
        {ahead && (
          <>
            <polyline points={ahead} className="route-glow" strokeWidth={7 * k} />
            <polyline points={ahead} className="route-ahead" strokeWidth={2.6 * k} />
          </>
        )}

        {/* closed roads */}
        {net.edges.filter((e) => closed.has(e.id)).map((e) => {
          const s = centres.get(e.id) ?? [];
          const [x0, y0] = s[0];
          const [x1, y1] = s[s.length - 1];
          const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
          return (
            <g key={`c-${e.id}`}>
              {e.lanes.map((l) => (
                <polyline key={`cl-${l.id}`} points={poly(l.shape)} className="closed-lane" strokeWidth={l.width} />
              ))}
              <g transform={`translate(${mx},${-my}) scale(${k})`} className="roadblock">
                <rect x={-14} y={-5} width={28} height={10} rx={2} />
                <text y={3.2} textAnchor="middle">CLOSED</text>
              </g>
            </g>
          );
        })}

        {/* selected road */}
        {net.edges.filter((e) => e.id === selectedRoad).map((e) =>
          e.lanes.map((l) => <polyline key={`s-${l.id}`} points={poly(l.shape)} className="selected-road" />),
        )}

        {/* corridor halos */}
        {Object.entries(corridor).map(([tls, st]) => {
          const j = tlsJunction.get(tls);
          if (!j) return null;
          return (
            <g key={`cor-${tls}`} transform={`translate(${j.x},${-j.y})`} className={`corridor ${st}`}>
              <circle r={17} className="cor-fill" />
              <circle r={17} className="cor-ring" />
            </g>
          );
        })}

        {/* signal heads */}
        {bars.map((b) => {
          const s = state.signals?.[b.tls]?.state;
          const cls = s ? SIGNAL_CLASS[s[b.index]] ?? "off" : "off";
          return (
            <g key={b.key}>
              <line x1={b.a[0]} y1={-b.a[1]} x2={b.b[0]} y2={-b.b[1]} className="signal-bg" />
              <line x1={b.a[0]} y1={-b.a[1]} x2={b.b[0]} y2={-b.b[1]} className={`signal ${cls}`} />
            </g>
          );
        })}

        {/* vehicles: green moving, red stopped (position = front bumper, angle clockwise from north) */}
        {(state.vehicles ?? []).map(([x, y, a, stopped], i) => (
          <rect key={i} x={-vw2} y={0.3} width={2 * vw2} height={vl} rx={0.9}
            className={stopped ? "veh stopped" : "veh"} transform={`translate(${x},${-y}) rotate(${a})`} />
        ))}

        {/* destination */}
        {destPoint && amb && amb.status !== "NO_ROUTE" && (
          <g transform={`translate(${destPoint[0]},${-destPoint[1]}) scale(${k})`} className="dest">
            <circle r={7} />
            <text y={2.6} textAnchor="middle">H</text>
            <text x={10} y={2.2} textAnchor="start" className="dest-label">DESTINATION</text>
          </g>
        )}

        {/* junction labels, corridor labels, click targets */}
        {net.tls.map((t) => {
          const j = tlsJunction.get(t.id);
          if (!j) return null;
          const cst = corridor[t.id];
          const owner = state.signals?.[t.id]?.owner;
          return (
            <g key={`t-${t.id}`} transform={`translate(${j.x},${-j.y})`}>
              {selectedTls === t.id && <circle r={15} className="tls-selected" />}
              <g transform={`translate(14,-14) scale(${k})`} className={`tls-chip ${owner === "CORRIDOR" ? "corridor-owned" : ""}`}>
                <rect x={-8} y={-6} width={16} height={12} rx={3} />
                <text y={3.3} textAnchor="middle">{t.id}</text>
              </g>
              {cst && (
                <g transform={`translate(0,${22 * k}) scale(${k})`} className={`cor-label ${cst}`}>
                  <rect x={-labelW(cst) / 2} y={-5.5} width={labelW(cst)} height={11} rx={5.5} />
                  <text y={2.2} textAnchor="middle">{CORRIDOR_LABEL[cst] ?? cst}</text>
                </g>
              )}
              <circle r={11} className="hit-tls" onClick={clickGuard(() => onSelectTls(selectedTls === t.id ? null : t.id))}>
                <title>Junction {t.id}: click for details</title>
              </circle>
            </g>
          );
        })}

        {/* ambulance */}
        {ambActive && amb?.position && (
          <g transform={`translate(${amb.position[0]},${-amb.position[1]}) scale(${k})`} className="ambulance">
            <circle r={10} className="amb-pulse" />
            <circle r={10} className="amb-halo" />
            <g transform={`rotate(${amb.position[2]})`}>
              <rect x={-2.4} y={0} width={4.8} height={10} rx={1.2} className="amb-body" />
              <path d="M-0.6 3.2h1.2v1.4h1.4v1.2h-1.4v1.4h-1.2v-1.4h-1.4v-1.2h1.4z" className="amb-cross" />
            </g>
          </g>
        )}

        {/* wide invisible hit areas for picking a road */}
        {net.edges.map((e) =>
          e.lanes.map((l) => (
            <polyline key={`h-${l.id}`} points={poly(l.shape)} className="hit" strokeWidth={l.width + 1}
              onClick={clickGuard(() => onSelectRoad(e.id === selectedRoad ? null : e.id))}>
              <title>Road {e.id}: click to select</title>
            </polyline>
          )),
        )}
      </svg>

      <div className="map-tools">
        <button title="Zoom in" onClick={() => zoomBy(1.4)}><IconPlus /></button>
        <button title="Zoom out" onClick={() => zoomBy(1 / 1.4)}><IconMinus /></button>
        <button title="Show whole map" onClick={() => { setFollow(false); setView(home); }}><IconReset /></button>
        <button title="Follow the ambulance" className={follow ? "on" : ""} disabled={!ambActive}
          onClick={() => setFollow((f) => !f)}><IconTarget /><span>Follow</span></button>
      </div>

      <div className="legend">
        <span><i className="sw veh-moving" />moving car</span>
        <span><i className="sw veh-stopped" />stopped car</span>
        <span><i className="sw sig-g" />green</span>
        <span><i className="sw sig-y" />yellow</span>
        <span><i className="sw sig-r" />red</span>
        <span><i className="sw route" />ambulance route</span>
        <span><i className="sw busy" />queue ≥ 3</span>
        <span><i className="sw jam" />queue ≥ 8</span>
        <span><i className="ring" />corridor junction</span>
      </div>
    </div>
  );
}
