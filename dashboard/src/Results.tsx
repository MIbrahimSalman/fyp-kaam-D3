// Results tab: the recorded Chapter 9 results, read from the experiment files through
// GET /api/results. Clearly labelled as recorded (5 evaluation seeds), never as the live run.
import { useEffect, useRef, useState } from "react";
import { api } from "./api";

interface Stat { mean: number | null; sd: number | null; n: number }
interface Paired { pct_change: number | null; ci95: (number | null)[]; seeds_better: number; n: number }
interface PairedBlock {
  profiles: string[];
  arms: string[];
  reference: string;
  seeds?: number[];
  values: Record<string, Record<string, Record<string, Stat>>>;
  paired: Record<string, Record<string, Record<string, Paired>>>;
}
type Det = { precision: number; recall: number; mAP50: number; mAP50_95: number };
interface Vision {
  model: string;
  epochs: number;
  inference_ms: number;
  test: { pretrained: Det & { per_class: Record<string, Det> }; finetuned: Det & { per_class: Record<string, Det> } };
  motorcycle_test: { pretrained: Det & { per_class: Record<string, Det> }; finetuned: Det & { per_class: Record<string, Det> } };
}
interface CountRow { group: string; clips: number; true: number; predicted: number; mae: number; wape: string; exact_clips: number }
export interface RecordedResults {
  note: string;
  sources: string[];
  signal: PairedBlock | null;
  routing: PairedBlock | null;
  corridor: PairedBlock | null;
  vision: Vision | null;
  counting: CountRow[] | null;
}

const CTRL_NAME: Record<string, string> = { fixed_time: "Fixed-time", adaptive: "Rule-adaptive", dqn: "DQN (AI)" };
const CTRL_COLOR: Record<string, string> = { fixed_time: "var(--r-fixed)", adaptive: "var(--r-adaptive)", dqn: "var(--r-dqn)" };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const pct = (v: number | null | undefined) => (v == null ? "–" : `${v > 0 ? "+" : ""}${v.toFixed(1)} %`);

const SIGNAL_VIEWS = [
  { id: "travel_time_mean_s", label: "Travel time", unit: "s", better: "lower", digits: 1 },
  { id: "waiting_time_mean_s", label: "Waiting time", unit: "s", better: "lower", digits: 1 },
  { id: "queue_mean_veh", label: "Queue", unit: "veh", better: "lower", digits: 2 },
  { id: "max_red_s", label: "Longest red", unit: "s", better: "lower", digits: 0 },
];

/* ---------------- grouped bar chart ---------------- */

interface Series { name: string; color: string; values: (number | null)[]; errors?: (number | null)[] }

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(500);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(220, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

const niceMax = (v: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
};

function GroupedBars({ groups, series, unit, digits = 1, height = 230 }: {
  groups: string[]; series: Series[]; unit: string; digits?: number; height?: number;
}) {
  const [ref, w] = useWidth();
  const pad = { l: 40, r: 8, t: 22, b: 26 };
  const ih = height - pad.t - pad.b;
  const iw = w - pad.l - pad.r;
  const max = Math.max(1e-9, ...series.flatMap((s) => s.values.map((v, i) => (v ?? 0) + (s.errors?.[i] ?? 0))));
  const yMax = niceMax(max * 1.1);
  const y = (v: number) => pad.t + ih - (v / yMax) * ih;
  const gw = iw / groups.length;
  const bw = Math.min(64, (gw * 0.7) / series.length);
  const ticks = [0, yMax / 2, yMax];
  return (
    <div ref={ref} className="bars">
      <svg width={w} height={height} role="img" aria-label="bar chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="grid" />
            <text x={pad.l - 6} y={y(t) + 4} className="tick" textAnchor="end">{t === 0 ? "0" : t >= 10 ? Math.round(t) : +t.toFixed(2)}</text>
          </g>
        ))}
        <text x={4} y={12} className="tick">{unit}</text>
        {groups.map((g, gi) => {
          const x0 = pad.l + gi * gw + (gw - bw * series.length) / 2;
          return (
            <g key={g}>
              {series.map((s, si) => {
                const v = s.values[gi];
                if (v == null) return null;
                const x = x0 + si * bw;
                const e = s.errors?.[gi] ?? 0;
                return (
                  <g key={s.name}>
                    <rect x={x + 2} y={y(v)} width={bw - 4} height={y(0) - y(v)} rx={3} fill={s.color} />
                    {e > 0 && (
                      <g className="whisker">
                        <line x1={x + bw / 2} x2={x + bw / 2} y1={y(v + e)} y2={y(Math.max(0, v - e))} />
                        <line x1={x + bw / 2 - 4} x2={x + bw / 2 + 4} y1={y(v + e)} y2={y(v + e)} />
                      </g>
                    )}
                    <text x={x + bw / 2} y={y(v + e) - 5} className="bar-value" textAnchor="middle">{v.toFixed(digits)}</text>
                  </g>
                );
              })}
              <text x={pad.l + gi * gw + gw / 2} y={height - 7} className="group-label" textAnchor="middle">{g}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Legend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <div className="r-legend">
      {items.map((i) => <span key={i.name}><i style={{ background: i.color }} />{i.name}</span>)}
    </div>
  );
}

/* ---------------- sections ---------------- */

function SignalSection({ d }: { d: PairedBlock }) {
  const [view, setView] = useState(SIGNAL_VIEWS[0]);
  const series: Series[] = d.arms.map((c) => ({
    name: CTRL_NAME[c] ?? c,
    color: CTRL_COLOR[c] ?? "var(--muted)",
    values: d.profiles.map((p) => d.values[p][c]?.[view.id]?.mean ?? null),
    errors: d.profiles.map((p) => d.values[p][c]?.[view.id]?.sd ?? null),
  }));
  return (
    <section className="r-card wide">
      <div className="r-head">
        <div>
          <h2>Signal control: three controllers, same traffic</h2>
          <p className="muted">Mean of {d.seeds?.length ?? 5} evaluation seeds per traffic level (bars) ± standard deviation (whiskers). Lower is better.</p>
        </div>
        <div className="seg small">
          {SIGNAL_VIEWS.map((v) => (
            <button key={v.id} className={view.id === v.id ? "on" : ""} onClick={() => setView(v)}>{v.label}</button>
          ))}
        </div>
      </div>
      <Legend items={series} />
      <GroupedBars groups={d.profiles.map(cap)} series={series} unit={view.unit} digits={view.digits} height={250} />
      <table className="r-table">
        <thead>
          <tr>
            <th>Change vs fixed-time</th>
            {d.profiles.map((p) => <th key={p}>{cap(p)}</th>)}
          </tr>
        </thead>
        <tbody>
          {["dqn", "adaptive"].filter((c) => d.arms.includes(c)).map((c) =>
            SIGNAL_VIEWS.slice(0, 2).map((v) => (
              <tr key={`${c}-${v.id}`}>
                <td>{CTRL_NAME[c]}: {v.label.toLowerCase()}</td>
                {d.profiles.map((p) => {
                  const x = d.paired[p]?.[c]?.[v.id];
                  return (
                    <td key={p} className={x && x.pct_change != null && x.pct_change < 0 ? "good" : "bad"}>
                      <b>{pct(x?.pct_change)}</b> <small>{x ? `${x.seeds_better}/${x.n} seeds` : ""}</small>
                    </td>
                  );
                })}
              </tr>
            )),
          )}
        </tbody>
      </table>
      <p className="hint">Paired comparison on the same seeds. Negative = better than fixed-time. The cost of the DQN is longer reds for some directions (see "Longest red"); the safety filter caps red at 90 s.</p>
    </section>
  );
}

function MissionSection({ d, title, subtitle, names, colors }: {
  d: PairedBlock; title: string; subtitle: string; names: Record<string, string>; colors: Record<string, string>;
}) {
  const ref = d.reference;
  const other = d.arms.find((a) => a !== ref) ?? ref;
  const series: Series[] = [ref, other].map((a) => ({
    name: names[a] ?? a,
    color: colors[a],
    values: d.profiles.map((p) => d.values[p][a]?.amb_travel_time_s?.mean ?? null),
    errors: d.profiles.map((p) => d.values[p][a]?.amb_travel_time_s?.sd ?? null),
  }));
  return (
    <section className="r-card">
      <div className="r-head"><div><h2>{title}</h2><p className="muted">{subtitle}</p></div></div>
      <Legend items={series} />
      <GroupedBars groups={d.profiles.map(cap)} series={series} unit="s" digits={1} height={220} />
      <div className="r-big">
        {d.profiles.map((p) => {
          const x = d.paired[p]?.[other]?.amb_travel_time_s;
          return (
            <div key={p}>
              <small>{cap(p)} traffic</small>
              <b className="good">{pct(x?.pct_change)}</b>
              <span className="muted">ambulance travel time · {x ? `${x.seeds_better}/${x.n} seeds` : ""}</span>
            </div>
          );
        })}
      </div>
      <table className="r-table compact">
        <thead><tr><th></th>{d.profiles.map((p) => <th key={p} colSpan={2}>{cap(p)}</th>)}</tr>
          <tr><th></th>{d.profiles.map((p) => [<th key={p + "a"}>{names[ref]}</th>, <th key={p + "b"}>{names[other]}</th>])}</tr></thead>
        <tbody>
          {[
            ["amb_waiting_s", "Ambulance time stopped (s)", 1],
            ["amb_stops", "Ambulance stops", 1],
            ["mission_window_queue_mean_veh", "Network queue during mission (veh)", 1],
          ].map(([m, label, dg]) => (
            <tr key={m as string}>
              <td>{label}</td>
              {d.profiles.map((p) => [ref, other].map((a) => (
                <td key={p + a}>{d.values[p][a]?.[m as string]?.mean?.toFixed(dg as number) ?? "–"}</td>
              )))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function VisionSection({ v, counting }: { v: Vision; counting: CountRow[] | null }) {
  const keys: [keyof Det, string][] = [["precision", "Precision"], ["recall", "Recall"], ["mAP50", "mAP50"], ["mAP50_95", "mAP50-95"]];
  const series: Series[] = [
    { name: "Pretrained (COCO)", color: "var(--r-pre)", values: keys.map(([k]) => v.test.pretrained[k]) },
    { name: `Fine-tuned ${v.model.replace(".pt", "").replace("yolo", "YOLO")}`, color: "var(--r-fine)", values: keys.map(([k]) => v.test.finetuned[k]) },
  ];
  const all = counting?.find((r) => r.group === "all vehicles");
  return (
    <section className="r-card wide">
      <div className="r-head">
        <div>
          <h2>Vehicle detection and counting (traffic video)</h2>
          <p className="muted">UA-DETRAC test set (40 sequences never seen in training). Higher is better. Inference {v.inference_ms} ms per image on a T4 GPU.</p>
        </div>
      </div>
      <div className="r-split">
        <div>
          <Legend items={series} />
          <GroupedBars groups={keys.map(([, l]) => l)} series={series} unit="" digits={3} height={220} />
        </div>
        <div>
          <table className="r-table compact">
            <thead><tr><th>Class</th><th>mAP50 pretrained</th><th>mAP50 fine-tuned</th><th>Recall fine-tuned</th></tr></thead>
            <tbody>
              {Object.keys(v.test.finetuned.per_class).map((c) => (
                <tr key={c}>
                  <td>{cap(c)}</td>
                  <td>{v.test.pretrained.per_class[c]?.mAP50.toFixed(3) ?? "–"}</td>
                  <td><b>{v.test.finetuned.per_class[c].mAP50.toFixed(3)}</b></td>
                  <td>{v.test.finetuned.per_class[c].recall.toFixed(3)}</td>
                </tr>
              ))}
              <tr>
                <td>Motorcycle <small>(COCO test)</small></td>
                <td>{v.motorcycle_test.pretrained.per_class.motorcycle?.mAP50.toFixed(3) ?? "–"}</td>
                <td><b>{v.motorcycle_test.finetuned.per_class.motorcycle?.mAP50.toFixed(3) ?? "–"}</b></td>
                <td>{v.motorcycle_test.finetuned.per_class.motorcycle?.recall.toFixed(3) ?? "–"}</td>
              </tr>
            </tbody>
          </table>
          {counting && (
            <>
              <h3 className="r-sub">Counting with ByteTrack (line crossing)</h3>
              {all && (
                <div className="r-big small">
                  <div><small>count error (WAPE)</small><b>{all.wape.replace(" ", "")}</b></div>
                  <div><small>mean error per clip</small><b>{all.mae.toFixed(2)}</b></div>
                  <div><small>counted / true</small><b>{all.predicted} / {all.true}</b></div>
                </div>
              )}
              <table className="r-table compact">
                <thead><tr><th>Vehicles</th><th>True</th><th>Counted</th><th>MAE</th><th>WAPE</th></tr></thead>
                <tbody>
                  {counting.filter((r) => ["car + bus + truck", "car", "bus", "truck"].includes(r.group)).map((r) => (
                    <tr key={r.group}><td>{cap(r.group)}</td><td>{r.true}</td><td>{r.predicted}</td><td>{r.mae.toFixed(2)}</td><td>{r.wape}</td></tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
      <p className="hint">Trucks are the weak class (only 274 truck boxes in the training data). Motorcycles were kept, not improved.</p>
    </section>
  );
}

export function ResultsView() {
  const [data, setData] = useState<RecordedResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api.results().then((d) => setData(d as RecordedResults)).catch((e) => setError((e as Error).message));
  }, []);

  if (error) return <div className="results"><div className="alert">Cannot load recorded results: {error}</div></div>;
  if (!data) return <div className="results"><p className="muted">Loading recorded results…</p></div>;
  return (
    <div className="results">
      <div className="r-banner">
        <b>Recorded results</b>
        <span>{data.note}</span>
        <span className="muted">Files: {data.sources.join(", ")}</span>
      </div>
      <div className="r-grid">
        {data.signal && <SignalSection d={data.signal} />}
        {data.routing && (
          <MissionSection d={data.routing} title="Ambulance routing around a slowed road"
            subtitle="One road on the route slowed to 2 m/s; green corridor off. Route fixed at dispatch vs live routing."
            names={{ static: "Fixed route", dynamic: "Live routing" }}
            colors={{ static: "var(--r-fixed)", dynamic: "var(--r-route)" }} />
        )}
        {data.corridor && (
          <MissionSection d={data.corridor} title="Green corridor"
            subtitle="Same ambulance trip with the corridor off and on; the ambulance always obeys red lights. The final 5 s setting was chosen on these same seeds, so treat it as an early estimate."
            names={{ corridor_off: "Corridor off", corridor_on: "Corridor on" }}
            colors={{ corridor_off: "var(--r-fixed)", corridor_on: "var(--r-dqn)" }} />
        )}
        {data.vision && <VisionSection v={data.vision} counting={data.counting} />}
      </div>
    </div>
  );
}
