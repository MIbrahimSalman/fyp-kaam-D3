import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, subscribeState } from "./api";
import { LineChart } from "./Charts";
import { controllerName, LiveHistory, type FeedEvent } from "./history";
import {
  IconBlock, IconCar, IconClock, IconCross, IconExpand, IconFlag, IconGauge, IconMoon, IconPause,
  IconPin, IconPlay, IconQueue, IconShield, IconSpark, IconStop, IconSun,
} from "./Icons";
import { CORRIDOR_LABEL, MapView } from "./MapView";
import { ResultsView } from "./Results";
import type { Ambulance, LiveState, Network, Options } from "./types";

const fmtTime = (s?: number | null) => {
  if (s === undefined || s === null) return "–";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};
const num = (v: unknown) => (typeof v === "number" ? v : null);
const ACTIVE = new Set(["starting", "running"]);
const SPEEDS = [1, 2, 5, 10, 30, 0];
const PROFILE_TEXT: Record<string, string> = {
  light: "200 veh/h per entry road",
  medium: "400 veh/h per entry road",
  heavy: "600 veh/h per entry road",
  uneven: "800 north–south, 100 east–west",
};
const CONTROLLER_TEXT: Record<string, string> = {
  fixed_time: "Normal timer, tuned for each traffic level",
  adaptive: "Rule: favour the approach with the most pressure",
  dqn: "Trained reinforcement-learning model (one network, 9 junctions)",
};
const STATUS_TEXT: Record<string, string> = {
  idle: "READY", starting: "STARTING", running: "LIVE", finished: "FINISHED", stopped: "STOPPED", error: "ERROR",
};

interface Toast extends FeedEvent { id: number }

type Theme = "light" | "dark";

export function App() {
  const [net, setNet] = useState<Network | null>(null);
  const [opts, setOpts] = useState<Options | null>(null);
  const [state, setState] = useState<LiveState>({ status: "idle", version: 0 });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [selectedRoad, setSelectedRoad] = useState<string | null>(null);
  const [selectedTls, setSelectedTls] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [tab, setTab] = useState<"live" | "results">(
    () => (new URLSearchParams(location.search).get("tab") === "results" ? "results" : "live"),
  );
  const [theme, setTheme] = useState<Theme>(() => {
    const q = new URLSearchParams(location.search).get("theme"); // e.g. /?theme=dark
    if (q === "light" || q === "dark") return q;
    return (localStorage.getItem("manzil-theme") as Theme) || "light";
  });

  const [controller, setController] = useState("fixed_time");
  const [profile, setProfile] = useState("medium");
  const [seed, setSeed] = useState(0);
  const [duration, setDuration] = useState(3600);
  const [speed, setSpeed] = useState(10);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [corridor, setCorridor] = useState(true);

  const history = useRef(new LiveHistory());
  const toastId = useRef(0);

  const pushToasts = useCallback((evs: FeedEvent[], now: number) => {
    const recent = evs.filter((e) => now - e.t <= 20);
    if (!recent.length) return;
    const added = recent.map((e) => ({ ...e, id: ++toastId.current }));
    setToasts((t) => [...t, ...added].slice(-3));
    for (const a of added) setTimeout(() => setToasts((t) => t.filter((x) => x.id !== a.id)), 5000);
  }, []);

  useEffect(() => {
    api.network().then(setNet).catch((e) => setError(`Cannot reach the API: ${e.message}`));
    api.options().then((o) => {
      setOpts(o);
      setController(o.defaults.controller);
      setProfile(o.defaults.profile);
      setOrigin(o.defaults.origin);
      setDestination(o.defaults.destination);
      setCorridor(o.defaults.corridor);
    }).catch(() => {});
    let seededRun: string | undefined;
    return subscribeState((s) => {
      history.current.ingest(s);
      if (s.run_id && s.run_id !== seededRun) {
        seededRun = s.run_id;
        api.history().then((h) => {
          if (h.run_id) history.current.seed(h.run_id, h.samples.map((x) => ({
            t: x.t, queued: x.queued, speedKmh: x.speed_kmh, waitS: x.wait_s, running: x.running, arrived: x.arrived,
          })));
        }).catch(() => {});
      }
      pushToasts(history.current.fresh, s.sim_time_s ?? 0);
      setState(s);
    });
  }, [pushToasts]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("manzil-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (state.speed != null && ACTIVE.has(state.status)) setSpeed(state.speed);
  }, [state.speed, state.status]);

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const running = ACTIVE.has(state.status);
  const live = state.status === "running";
  const amb = state.ambulance ?? null;
  const ambBusy = !!amb && (amb.status === "ACTIVE" || amb.status === "PENDING");
  const st = state.stats;
  const progress = state.end_s ? Math.min(100, ((state.sim_time_s ?? 0) / state.end_s) * 100) : 0;
  const edgeIds = useMemo(() => (net ? net.edges.map((e) => e.id) : []), [net]);

  const togglePause = useCallback(() => {
    if (state.status !== "running") return;
    act(() => api.pause(!state.paused));
  }, [state.status, state.paused]); // eslint-disable-line react-hooks/exhaustive-deps

  // Space bar pauses / resumes (not while typing in a field).
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const el = ev.target as HTMLElement;
      if (ev.code !== "Space" || ev.repeat || ["INPUT", "SELECT", "TEXTAREA"].includes(el?.tagName)) return;
      // A focused button would otherwise be clicked again by Space: take focus off it.
      if (el?.tagName === "BUTTON") el.blur();
      ev.preventDefault();
      togglePause();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePause]);

  const demoPreset = () => {
    const dqnOk = opts?.controllers.find((c) => c.id === "dqn")?.available;
    setController(dqnOk ? "dqn" : "adaptive");
    setProfile("heavy");
    setSeed(0);
    setDuration(3600);
    setSpeed(10);
    if (opts) {
      setOrigin(opts.defaults.origin);
      setDestination(opts.defaults.destination);
    }
    setCorridor(true);
  };

  const changeSpeed = (v: number) => {
    setSpeed(v);
    if (running) api.speed(v).catch(() => {});
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  const samples = history.current.samples;
  const markers = history.current.markers;
  const events = history.current.events;
  const statusLabel = state.paused && live ? "PAUSED" : STATUS_TEXT[state.status] ?? state.status;

  return (
    <div className={`app tab-${tab}`}>
      {/* ---------- top bar ---------- */}
      <header className="topbar">
        <div className="brand">
          <span className="logo">M</span>
          <div>
            <h1>Manzil</h1>
            <p>Intelligent Traffic &amp; Emergency Routing · live SUMO simulation</p>
          </div>
        </div>
        <div className="tabs" role="tablist">
          <button role="tab" className={tab === "live" ? "on" : ""} onClick={() => setTab("live")}>Live simulation</button>
          <button role="tab" className={tab === "results" ? "on" : ""} onClick={() => setTab("results")}>Recorded results</button>
        </div>
        <div className="run-info">
          <span className={`status-pill ${state.paused && live ? "paused" : state.status}`} data-testid="status">
            {live && !state.paused && <i className="live-dot" />}{statusLabel}
          </span>
          <div className="clock">
            <span className="clock-label">Simulated time</span>
            <span className="clock-value">{fmtTime(state.sim_time_s)}<small> / {fmtTime(state.end_s)}</small></span>
            <div className="progress"><div style={{ width: `${progress}%` }} /></div>
          </div>
          {state.config && (
            <div className="run-chips">
              <span className="chip strong">{controllerName(state.config.controller)}</span>
              <span className="chip">{state.config.profile} traffic</span>
              <span className="chip">seed {state.config.seed}</span>
            </div>
          )}
        </div>
        <div className="top-actions">
          <button className="icon-btn" title="Switch light / dark" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
            {theme === "light" ? <IconMoon /> : <IconSun />}
          </button>
          <button className="icon-btn" title="Full screen" onClick={toggleFullscreen}><IconExpand /></button>
        </div>
      </header>

      {tab === "results" && <ResultsView />}

      {/* ---------- headline numbers ---------- */}
      <section className="kpis" hidden={tab !== "live"}>
        <Kpi icon={<IconCar />} label="Vehicles on the road" value={st?.running} />
        <Kpi icon={<IconQueue />} label="Queued (stopped)" value={st?.halting} tone="warn" />
        <Kpi icon={<IconGauge />} label="Average speed" value={st?.mean_speed_mps != null ? (st.mean_speed_mps * 3.6).toFixed(0) : undefined} unit="km/h" />
        <Kpi icon={<IconClock />} label="Avg wait of stopped cars" value={st?.mean_wait_s != null ? st.mean_wait_s.toFixed(0) : undefined} unit="s" />
        <Kpi icon={<IconFlag />} label="Trips completed" value={st?.arrived} sub={st ? `of ${st.planned} planned` : undefined} />
        <Kpi icon={<IconShield />} label="Safety violations" value={st?.safety_violations}
          tone={st ? (st.safety_violations ? "bad" : "good") : undefined}
          sub={st ? "checked every second" : undefined} />
      </section>

      <main className="main" hidden={tab !== "live"}>
        {/* ---------- map ---------- */}
        <section className="map-area">
          {net ? (
            <MapView net={net} state={state} selectedRoad={selectedRoad} selectedTls={selectedTls}
              onSelectRoad={setSelectedRoad} onSelectTls={setSelectedTls} />
          ) : (
            <div className="placeholder">{error ?? "Loading network…"}</div>
          )}
          {state.paused && live && <div className="paused-banner"><IconPause /> PAUSED <small>press Space to resume</small></div>}
          {selectedRoad && (
            <div className="road-bar">
              <span className="road-name"><IconPin /> Road <b>{selectedRoad}</b></span>
              <button className="danger" disabled={busy || !live || (state.closed_edges ?? []).includes(selectedRoad)}
                onClick={() => act(async () => { await api.closeRoad(selectedRoad); setSelectedRoad(null); })}>
                <IconBlock /> Close road
              </button>
              <button disabled={ambBusy} onClick={() => setOrigin(selectedRoad)}>Set as ambulance start</button>
              <button disabled={ambBusy} onClick={() => setDestination(selectedRoad)}>Set as destination</button>
              <button className="ghost" onClick={() => setSelectedRoad(null)}>✕</button>
            </div>
          )}
          <div className="toasts">
            {toasts.map((t) => (
              <div key={t.id} className={`toast ${t.tone}`}>{t.text}</div>
            ))}
          </div>
        </section>

        {/* ---------- side panel ---------- */}
        <aside className="side">
          {(error || state.error) && <div className="alert" onClick={() => setError(null)}>{error ?? state.error}</div>}

          {running ? (
            <div className="card">
              <div className="card-title">Simulation</div>
              <div className="run-summary">
                <b>{controllerName(state.config?.controller)}</b> controlling all 9 junctions
                <span className="muted">{CONTROLLER_TEXT[state.config?.controller ?? ""]}</span>
              </div>
              <div className="buttons">
                <button className="primary" disabled={busy || !live} onClick={togglePause}>
                  {state.paused ? <><IconPlay /> Resume</> : <><IconPause /> Pause</>}
                </button>
                <button className="danger" disabled={busy} onClick={() => act(api.stop)}>
                  <IconStop /> Stop
                </button>
              </div>
              <div className="field-label">Speed</div>
              <div className="seg">
                {SPEEDS.map((v) => (
                  <button key={v} className={speed === v ? "on" : ""} onClick={() => changeSpeed(v)}>
                    {v === 0 ? "Max" : `${v}×`}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-title row-between">
                Run setup
                <button className="link-btn" onClick={demoPreset} title="DQN, heavy traffic, seed 0, default ambulance trip">
                  <IconSpark /> Demo preset
                </button>
              </div>
              <div className="field-label">Signal controller</div>
              <div className="seg">
                {opts?.controllers.map((c) => (
                  <button key={c.id} className={controller === c.id ? "on" : ""} disabled={!c.available}
                    title={c.available ? c.label : c.note} onClick={() => setController(c.id)}>
                    {controllerName(c.id)}
                  </button>
                ))}
              </div>
              <p className="hint">{CONTROLLER_TEXT[controller]}</p>
              <div className="field-label">Traffic level</div>
              <div className="seg">
                {opts?.profiles.map((p) => (
                  <button key={p.id} className={profile === p.id ? "on" : ""} onClick={() => setProfile(p.id)}>
                    {p.id[0].toUpperCase() + p.id.slice(1)}
                  </button>
                ))}
              </div>
              <p className="hint">{PROFILE_TEXT[profile]}</p>
              <div className="row">
                <label>Seed
                  <input type="number" min={0} value={seed} onChange={(e) => setSeed(Number(e.target.value))} />
                </label>
                <label>Length (s)
                  <input type="number" min={60} step={60} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
                </label>
              </div>
              <div className="field-label">Speed</div>
              <div className="seg">
                {SPEEDS.map((v) => (
                  <button key={v} className={speed === v ? "on" : ""} onClick={() => changeSpeed(v)}>
                    {v === 0 ? "Max" : `${v}×`}
                  </button>
                ))}
              </div>
              <button className="primary big" disabled={busy}
                onClick={() => act(() => api.start({ controller, profile, seed, duration_s: duration, speed }))}>
                <IconPlay /> Start simulation
              </button>
            </div>
          )}

          {selectedTls && net && (
            <JunctionCard net={net} state={state} tls={selectedTls} onClose={() => setSelectedTls(null)} />
          )}

          <EmergencyCard
            amb={amb}
            net={net}
            simTime={state.sim_time_s ?? 0}
            live={live}
            busy={busy}
            ambBusy={ambBusy}
            origin={origin}
            destination={destination}
            corridor={corridor}
            edgeIds={edgeIds}
            setOrigin={setOrigin}
            setDestination={setDestination}
            setCorridor={setCorridor}
            onDispatch={() => act(() => api.dispatch(origin, destination, corridor))}
          />

          <div className="card feed">
            <div className="card-title">What is happening</div>
            {events.length === 0 && <p className="muted">Start a run to see events here.</p>}
            <ul>
              {events.slice().reverse().slice(0, 60).map((e) => (
                <li key={e.key} className={e.tone}>
                  <span className="feed-time">{fmtTime(e.t)}</span>
                  <span className="feed-dot" />
                  <span className="feed-text">{e.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>

      {/* ---------- live charts ---------- */}
      <section className="charts" hidden={tab !== "live"}>
        <LineChart title="Vehicles queued" unit="veh" color="var(--c-queue)" markers={markers}
          points={samples.map((s) => ({ t: s.t, v: s.queued }))} />
        <LineChart title="Average speed" unit="km/h" color="var(--c-speed)" markers={markers}
          points={samples.map((s) => ({ t: s.t, v: s.speedKmh }))} />
        <LineChart title="Average wait of stopped cars" unit="s" color="var(--c-wait)" markers={markers}
          points={samples.map((s) => ({ t: s.t, v: s.waitS }))} />
        <LineChart title="Trips completed" unit="veh" color="var(--c-arrived)" markers={markers}
          points={samples.map((s) => ({ t: s.t, v: s.arrived }))} />
      </section>
    </div>
  );
}

function Kpi({ icon, label, value, unit, sub, tone }: {
  icon: React.ReactNode; label: string; value?: number | string; unit?: string; sub?: string; tone?: string;
}) {
  return (
    <div className={`kpi ${tone ?? ""}`}>
      <div className="kpi-icon">{icon}</div>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value ?? "–"}{value != null && unit && <small> {unit}</small>}</div>
        {sub && <div className="kpi-sub">{sub}</div>}
      </div>
    </div>
  );
}

/** Junctions the route passes through, in order, with where the ambulance is. */
function routeJunctions(net: Network, amb: Ambulance) {
  const tlsByJunction = new Map(net.tls.map((t) => [t.junction, t.id]));
  const toNode = new Map(net.edges.map((e) => [e.id, e.to]));
  const cur = amb.edge && !amb.edge.startsWith(":") ? amb.edge : amb.driven[amb.driven.length - 1];
  const ci = amb.route.indexOf(cur ?? "");
  const inJunction = !!amb.edge?.startsWith(":");
  const out: { tls: string; passed: boolean; next: boolean }[] = [];
  amb.route.forEach((e, i) => {
    const tls = tlsByJunction.get(toNode.get(e) ?? "");
    if (!tls) return;
    const passed = amb.status === "ARRIVED" || (ci >= 0 && (i < ci || (i === ci && inJunction)));
    out.push({ tls, passed, next: false });
  });
  const n = out.find((x) => !x.passed);
  if (n && amb.status === "ACTIVE") n.next = true;
  return out;
}

function EmergencyCard(p: {
  amb: Ambulance | null; net: Network | null; simTime: number; live: boolean; busy: boolean; ambBusy: boolean;
  origin: string; destination: string; corridor: boolean; edgeIds: string[];
  setOrigin: (v: string) => void; setDestination: (v: string) => void; setCorridor: (v: boolean) => void;
  onDispatch: () => void;
}) {
  const { amb, net } = p;
  const m = amb?.metrics ?? null;
  const steps = amb && net ? routeJunctions(net, amb) : [];
  const elapsed = amb?.dispatch_s != null ? Math.max(0, p.simTime - amb.dispatch_s) : null;
  const trig = amb?.route_triggers[amb.route_triggers.length - 1];

  return (
    <div className={`card emergency ${p.ambBusy ? "active" : ""}`}>
      <div className="card-title"><span className="amb-icon"><IconCross size={14} /></span> Emergency</div>

      {p.ambBusy && amb && (
        <>
          <div className="amb-banner">
            <span className="siren" />
            {amb.status === "PENDING" ? "AMBULANCE DISPATCHED" : "AMBULANCE EN ROUTE"}
          </div>
          <div className="amb-stats">
            <div className="amb-timer"><small>time since dispatch</small><b>{fmtTime(elapsed)}</b></div>
            <div><small>speed</small><b>{amb.speed_mps != null ? (amb.speed_mps * 3.6).toFixed(0) : "–"}<i> km/h</i></b></div>
            <div><small>stops</small><b>{amb.stops}</b></div>
            <div><small>time stopped</small><b>{amb.time_stopped_s.toFixed(0)}<i> s</i></b></div>
          </div>
          <div className="kv"><span>Route</span>
            <b>version {amb.route_version}{amb.route_version > 1 && trig ? <small> (re-routed: {trig === "closure" ? "road closed" : "faster route"})</small> : null}</b>
          </div>
          <div className="kv"><span>Green corridor</span><b>{amb.corridor_enabled ? "on" : "off"}</b></div>
          <RouteSteps steps={steps} corridor={amb.corridor} destination={amb.destination} />
        </>
      )}

      {amb && amb.status === "NO_ROUTE" && <div className="alert">No route from {amb.origin} to {amb.destination}.</div>}

      {amb && amb.status === "ARRIVED" && m && (
        <div className="mission-result">
          <div className="result-head">Last ambulance: arrived</div>
          <div className="result-grid">
            <div><small>travel time</small><b>{fmtTime(num(m.amb_travel_time_s))}</b></div>
            <div><small>empty-road time</small><b>{fmtTime(num(m.amb_free_flow_time_s))}</b></div>
            <div><small>extra delay</small><b>{num(m.amb_excess_delay_s)?.toFixed(0) ?? "–"} s</b></div>
            <div><small>stops</small><b>{String(m.amb_stops ?? "–")}</b></div>
            <div><small>time stopped</small><b>{num(m.amb_waiting_s)?.toFixed(0) ?? "–"} s</b></div>
            <div><small>red lights crossed</small><b className={num(m.amb_red_crossings) ? "bad" : "good"}>{String(m.amb_red_crossings ?? "–")}</b></div>
          </div>
          <p className="hint">One live run. The measured averages over 5 seeds are in Chapter 9 of the report.</p>
        </div>
      )}

      {!p.ambBusy && (
        <>
          <div className="row">
            <label>Start road
              <select value={p.origin} onChange={(e) => p.setOrigin(e.target.value)}>
                {p.edgeIds.map((id) => <option key={id}>{id}</option>)}
              </select>
            </label>
            <label>Destination road
              <select value={p.destination} onChange={(e) => p.setDestination(e.target.value)}>
                {p.edgeIds.map((id) => <option key={id}>{id}</option>)}
              </select>
            </label>
          </div>
          <p className="hint">Tip: click a road on the map to set it as start or destination.</p>
          <label className="switch">
            <input type="checkbox" checked={p.corridor} onChange={(e) => p.setCorridor(e.target.checked)} />
            <span className="track"><span className="thumb" /></span>
            Green corridor: turn lights green ahead of the ambulance
          </label>
          <button className="amb-btn big" disabled={p.busy || !p.live}
            title={p.live ? "" : "Start a simulation first"} onClick={p.onDispatch}>
            <IconCross /> Dispatch ambulance
          </button>
        </>
      )}
    </div>
  );
}

function RouteSteps({ steps, corridor, destination }: {
  steps: { tls: string; passed: boolean; next: boolean }[]; corridor: Record<string, string>; destination: string;
}) {
  return (
    <ol className="route-steps">
      {steps.map((s, i) => {
        const c = corridor[s.tls];
        return (
          <li key={`${s.tls}-${i}`} className={`${s.passed ? "passed" : ""} ${s.next ? "next" : ""}`}>
            <span className="step-dot">{s.passed ? "✓" : ""}</span>
            <span className="step-name">Junction {s.tls}</span>
            {c && <span className={`cor-chip ${c}`}>{CORRIDOR_LABEL[c] ?? c}</span>}
            {!c && s.next && <span className="cor-chip muted">next</span>}
          </li>
        );
      })}
      <li className="dest-step"><span className="step-dot">H</span><span className="step-name">{destination}</span></li>
    </ol>
  );
}

/** Compass side an incoming edge arrives from, using the junction coordinates. */
function approachSide(net: Network, edgeId: string): string {
  const e = net.edges.find((x) => x.id === edgeId);
  const j = new Map(net.junctions.map((n) => [n.id, n]));
  const a = e && j.get(e.from);
  const b = e && j.get(e.to);
  if (!a || !b) return "?";
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dy) >= Math.abs(dx)) return dy > 0 ? "south" : "north";
  return dx > 0 ? "west" : "east";
}

function JunctionCard({ net, state, tls, onClose }: { net: Network; state: LiveState; tls: string; onClose: () => void }) {
  const t = net.tls.find((x) => x.id === tls);
  const s = state.signals?.[tls];
  const green = new Set<string>();
  if (t && s) {
    for (const lk of t.links) {
      if ("Gg".includes(s.state[lk.index] ?? "")) {
        const edge = net.edges.find((e) => e.lanes.some((l) => l.id === lk.from_lane));
        if (edge) green.add(approachSide(net, edge.id));
      }
    }
  }
  const order = ["north", "south", "east", "west"].filter((d) => green.has(d));
  const corr = state.ambulance?.corridor?.[tls];
  const ctrl = s?.owner === "CORRIDOR" ? "Green corridor (ambulance)" : controllerName(state.config?.controller);
  return (
    <div className="card junction-card">
      <div className="card-title row-between">Junction {tls}<button className="ghost" onClick={onClose}>✕</button></div>
      {!s ? <p className="muted">No data yet: start a run.</p> : (
        <>
          <div className="kv"><span>Controlled by</span><b>{ctrl}</b></div>
          <div className="kv"><span>Signal now</span>
            <b>{s.in_transition ? "changing (yellow / all-red)" : order.length ? `green from ${order.join(" & ")}` : "all red"}</b>
          </div>
          <div className="kv"><span>Time in this phase</span><b>{s.elapsed_s.toFixed(0)} s</b></div>
          <div className="kv"><span>Vehicles queued</span><b>{s.queue}</b></div>
          <div className="kv"><span>Avg wait of queued cars</span><b>{s.queue ? (s.wait_s / s.queue).toFixed(0) : 0} s</b></div>
          {corr && <div className="kv"><span>Corridor</span><b className={`cor-chip ${corr}`}>{CORRIDOR_LABEL[corr] ?? corr}</b></div>}
          <p className="hint">Every change goes through the safety filter: min green 10 s (5 s for the ambulance corridor), yellow 3 s, all-red 2 s.</p>
        </>
      )}
    </div>
  );
}
