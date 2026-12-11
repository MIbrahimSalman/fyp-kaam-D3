// Keeps what the dashboard has seen during the current run: a time series for the charts and a
// plain-language event feed. Everything here is derived from the live states the API streams;
// nothing is invented. It resets when a new run starts.
import type { LiveState } from "./types";

export interface Sample {
  t: number; // simulation time (s)
  queued: number;
  speedKmh: number | null;
  waitS: number | null;
  running: number;
  arrived: number;
}

export type Tone = "info" | "good" | "warn" | "bad" | "amb";

export interface FeedEvent {
  key: string;
  t: number;
  tone: Tone;
  text: string;
  toast?: boolean; // also shown as a pop-up
}

export interface Marker {
  t: number;
  label: string;
  tone: Tone;
}

const SAMPLE_EVERY_S = 5;
const CONTROLLER_NAMES: Record<string, string> = {
  fixed_time: "Fixed-time",
  adaptive: "Rule-adaptive",
  dqn: "DQN (AI)",
};
export const controllerName = (id?: string) => (id ? CONTROLLER_NAMES[id] ?? id : "–");

const TRIGGER_TEXT: Record<string, string> = {
  closure: "a road on its route was closed",
  improvement: "a faster route appeared",
  dispatch: "dispatch",
};

export function corridorText(state: string, tls: string, ev: { reason?: string; recovery_s?: number }) {
  switch (state) {
    case "REQUESTED":
      return { tone: "info" as Tone, text: `Junction ${tls}: green requested for the ambulance` };
    case "SAFE_TRANSITION":
      return { tone: "warn" as Tone, text: `Junction ${tls}: changing safely (yellow, then all-red)` };
    case "ACTIVE_PRIORITY":
      return { tone: "good" as Tone, text: `Junction ${tls}: GREEN for the ambulance` };
    case "PASSAGE":
      return { tone: "good" as Tone, text: `Ambulance passed junction ${tls}` };
    case "RECOVERY":
      return { tone: "info" as Tone, text: `Junction ${tls}: back to normal control` };
    case "IDLE":
      return {
        tone: "info" as Tone,
        text: `Junction ${tls}: queue recovered${ev.recovery_s != null ? ` in ${Math.round(ev.recovery_s)} s` : ""}`,
      };
    case "CANCELLED":
      return {
        tone: "info" as Tone,
        text: `Junction ${tls}: request withdrawn${ev.reason ? ` (${ev.reason.replace("_", " ")})` : ""}`,
      };
    default:
      return { tone: "info" as Tone, text: `Junction ${tls}: ${state}` };
  }
}

export class LiveHistory {
  runId: string | undefined;
  samples: Sample[] = [];
  events: FeedEvent[] = [];
  markers: Marker[] = [];
  private seen = new Set<string>();
  private nextSampleT = 0;
  private prev: LiveState | null = null;
  /** Samples the server kept from before this page started listening (page reload mid-run). */
  seed(runId: string, server: Sample[]) {
    if (runId !== this.runId) return;
    const first = this.samples.length ? this.samples[0].t : Infinity;
    this.samples = [...server.filter((s) => s.t < first), ...this.samples];
  }

  /** Events added by the last ingest that should pop up. */
  fresh: FeedEvent[] = [];

  private add(ev: FeedEvent, marker?: string) {
    if (this.seen.has(ev.key)) return;
    this.seen.add(ev.key);
    this.events.push(ev);
    if (this.events.length > 200) this.events.shift();
    if (ev.toast) this.fresh.push(ev);
    if (marker) this.markers.push({ t: ev.t, label: marker, tone: ev.tone });
  }

  ingest(s: LiveState) {
    this.fresh = [];
    if (s.run_id && s.run_id !== this.runId) {
      this.runId = s.run_id;
      this.samples = [];
      this.events = [];
      this.markers = [];
      this.seen.clear();
      this.nextSampleT = 0;
      this.prev = null;
      const c = s.config;
      if (c) {
        this.add({
          key: "run-start", t: 0, tone: "info", toast: true,
          text: `Run started: ${controllerName(c.controller)}, ${c.profile} traffic, seed ${c.seed}`,
        });
      }
    }
    if (!this.runId) return;
    const t = s.sim_time_s ?? 0;
    const prev = this.prev;

    // time series
    if (s.stats && t >= this.nextSampleT) {
      this.samples.push({
        t,
        queued: s.stats.halting,
        speedKmh: s.stats.mean_speed_mps != null ? s.stats.mean_speed_mps * 3.6 : null,
        waitS: s.stats.mean_wait_s ?? null,
        running: s.stats.running,
        arrived: s.stats.arrived,
      });
      this.nextSampleT = Math.floor(t / SAMPLE_EVERY_S) * SAMPLE_EVERY_S + SAMPLE_EVERY_S;
    }

    // run status
    if (prev && prev.paused !== s.paused && s.status === "running") {
      this.add({ key: `pause-${s.version}`, t, tone: "info", text: s.paused ? "Simulation paused" : "Simulation resumed" });
    }
    if (prev && prev.status !== s.status && (s.status === "finished" || s.status === "stopped")) {
      this.add({ key: `end-${s.status}`, t, tone: "info", toast: true, text: s.status === "finished" ? "Run finished" : "Run stopped" });
    }

    // road closures
    for (const c of s.closures ?? []) {
      this.add({ key: `close-${c.edge_id}`, t: c.time_s, tone: "bad", toast: true, text: `Road ${c.edge_id} closed (incident)` }, "road closed");
    }

    // ambulance
    const a = s.ambulance;
    if (a) {
      const id = a.vehicle_id;
      if (a.dispatch_s != null) {
        this.add({
          key: `${id}-dispatch`, t: a.dispatch_s, tone: "amb", toast: true,
          text: `Ambulance dispatched: ${a.origin} → ${a.destination}, green corridor ${a.corridor_enabled ? "on" : "off"}`,
        }, "ambulance dispatched");
      }
      a.route_triggers.forEach((trig, i) => {
        if (i === 0) return;
        this.add({
          key: `${id}-route-${i + 1}`, t, tone: "warn", toast: true,
          text: `New route (v${i + 1}): ${TRIGGER_TEXT[trig] ?? trig}`,
        }, "rerouted");
      });
      for (const ev of a.corridor_events) {
        const { tone, text } = corridorText(ev.state, ev.tls, ev);
        this.add({ key: `${id}-cor-${ev.time_s}-${ev.tls}-${ev.state}`, t: ev.time_s, tone, text, toast: ev.state === "ACTIVE_PRIORITY" });
      }
      if (a.status === "ARRIVED" && a.arrival_s != null) {
        const tt = a.dispatch_s != null ? Math.round(a.arrival_s - a.dispatch_s) : null;
        this.add({
          key: `${id}-arrived`, t: a.arrival_s, tone: "good", toast: true,
          text: `Ambulance arrived${tt != null ? ` in ${tt} s` : ""}`,
        }, "ambulance arrived");
      }
      if (a.status === "NO_ROUTE") {
        this.add({ key: `${id}-noroute`, t, tone: "bad", toast: true, text: "No route to the destination" });
      }
    }
    this.events.sort((x, y) => x.t - y.t);
    this.prev = s;
  }
}
