"""Recorded experiment results for the dashboard's Results tab (W5).

Read-only: every number comes from the result files the experiments wrote (the ones behind
Chapter 9 of the D3 report). Nothing is recomputed or typed in by hand, so the tab cannot drift
from the files. A missing file leaves its section as ``None``.

Sources::

    results/phase4/comparison/summary.json   fixed-time vs adaptive vs DQN (Table 9.4)
    results/phase3/routing/summary.json      static vs live routing, obstruction (Table 9.5)
    results/phase3/corridor/summary.json     corridor off vs on, v2 (Table 9.6)
    results/vision/metrics.json              YOLO11s pretrained vs fine-tuned (Table 9.2)
    results/vision/tracking/mae_table.csv    counting error (Table 9.3)
"""

from __future__ import annotations

import csv
import json
from functools import lru_cache
from pathlib import Path

from manzil.experiments.runner import REPO_ROOT

SIGNAL_FILE = Path("results/phase4/comparison/summary.json")
ROUTING_FILE = Path("results/phase3/routing/summary.json")
CORRIDOR_FILE = Path("results/phase3/corridor/summary.json")
VISION_FILE = Path("results/vision/metrics.json")
COUNTING_FILE = Path("results/vision/tracking/mae_table.csv")

SIGNAL_METRICS = ("travel_time_mean_s", "waiting_time_mean_s", "queue_mean_veh", "max_red_s",
                  "throughput_veh")  # fmt: skip
MISSION_METRICS = ("amb_travel_time_s", "amb_waiting_s", "amb_stops",
                   "mission_window_queue_mean_veh")  # fmt: skip
DETECTION_KEYS = ("precision", "recall", "mAP50", "mAP50_95")


def _r(x, nd=3):
    return round(x, nd) if isinstance(x, (int, float)) else None


def _paired(summary: dict, metrics) -> dict:
    """Means (with sd) per profile and arm, and paired differences against the reference arm."""
    out = {"profiles": summary["profiles"], "arms": summary["controllers"],
           "reference": summary["reference"], "values": {}, "paired": {}}  # fmt: skip
    for p in summary["profiles"]:
        out["values"][p] = {}
        for c in summary["controllers"]:
            s = summary["summary"][p][c]
            out["values"][p][c] = {
                m: {"mean": _r(s[m]["mean"]), "sd": _r(s[m]["sd"]), "n": s[m]["n"]}
                for m in metrics
                if isinstance(s.get(m), dict)
            }
            out["seeds"] = s.get("seeds", out.get("seeds"))
        out["paired"][p] = {}
        for c, by_metric in summary.get("paired", {}).get(p, {}).items():
            out["paired"][p][c] = {
                m: {
                    "pct_change": _r(d["pct_change"], 1),
                    "ci95": [_r(v) for v in d["ci95"]],
                    "seeds_better": d["seeds_better"],
                    "n": d["n"],
                }
                for m, d in by_metric.items()
                if m in metrics
            }
    return out


def _vision(metrics: dict) -> dict:
    def block(d):
        return {
            **{k: _r(d[k]) for k in DETECTION_KEYS},
            "per_class": {
                c: {k: _r(v[k]) for k in DETECTION_KEYS} for c, v in d.get("per_class", {}).items()
            },  # fmt: skip
        }

    return {
        "model": metrics["config"]["model"],
        "epochs": metrics["config"]["epochs"],
        "test": {
            "pretrained": block(metrics["baseline_pretrained_coco"]["test"]),
            "finetuned": block(metrics["finetuned"]["test"]),
        },
        "motorcycle_test": {
            "pretrained": block(metrics["baseline_pretrained_coco"]["test_motorcycle"]),
            "finetuned": block(metrics["finetuned"]["test_motorcycle"]),
        },
        "inference_ms": _r(metrics["finetuned"]["test"]["speed_ms_per_image"]["inference"], 1),
    }


def _counting(path: Path) -> list[dict]:
    rows = []
    with path.open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append({
                "group": r["group"], "clips": int(r["clips"]), "true": int(r["true"]),
                "predicted": int(r["predicted"]), "mae": float(r["MAE"]),
                "wape": r["WAPE"], "exact_clips": int(r["exact clips"]),
            })  # fmt: skip
    return rows


def _load(rel: Path, fn, root: Path):
    path = root / rel
    if not path.is_file():
        return None
    if path.suffix == ".json":
        return fn(json.loads(path.read_text(encoding="utf-8")))
    return fn(path)


@lru_cache(maxsize=2)
def recorded_results(root: Path = REPO_ROOT) -> dict:
    return {
        "note": "Recorded results from the experiment files (D3 report, Chapter 9). "
        "Means of 5 evaluation seeds (0-4), not the live run.",
        "sources": [
            str(p).replace("\\", "/")
            for p in (SIGNAL_FILE, ROUTING_FILE, CORRIDOR_FILE, VISION_FILE, COUNTING_FILE)
        ],  # fmt: skip
        "signal": _load(SIGNAL_FILE, lambda d: _paired(d, SIGNAL_METRICS), root),
        "routing": _load(ROUTING_FILE, lambda d: _paired(d, MISSION_METRICS), root),
        "corridor": _load(CORRIDOR_FILE, lambda d: _paired(d, MISSION_METRICS), root),
        "vision": _load(VISION_FILE, _vision, root),
        "counting": _load(COUNTING_FILE, _counting, root),
    }
