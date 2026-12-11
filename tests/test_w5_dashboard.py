"""Dashboard v2 additions to the live API (W5): pause / resume (FR-02) and the extra state the
new dashboard draws (stopped flag per vehicle, junction queues, mean wait, ambulance stop time).
All values come from a real SUMO run."""

from __future__ import annotations

import json
import time

import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")
from fastapi.testclient import TestClient  # noqa: E402

from manzil.api.app import create_app  # noqa: E402


@pytest.fixture()
def client(tmp_path):
    app = create_app(runs_dir=tmp_path / "live", serve_dashboard=False)
    with TestClient(app) as c:
        c.session = app.state.session
        yield c
        app.state.session.stop()


def _start(client, **kw):
    body = {"controller": "fixed_time", "profile": "medium", "duration_s": 900, "speed": 0, **kw}
    r = client.post("/api/run/start", json=body)
    assert r.status_code == 200, r.text
    return client.session.wait_for(lambda s: s["status"] == "running" and s["sim_time_s"] >= 60)


def test_pause_needs_an_active_run(client):
    assert client.post("/api/run/pause", json={"paused": True}).status_code == 409


def test_pause_holds_the_clock_and_resume_continues(client):
    _start(client)
    assert client.post("/api/run/pause", json={"paused": True}).json() == {"paused": True}
    time.sleep(0.3)  # let the worker finish the step it was in
    t0 = client.get("/api/state").json()["sim_time_s"]
    time.sleep(0.5)
    s = client.get("/api/state").json()
    assert s["paused"] is True
    assert s["sim_time_s"] == t0

    # Commands still run while paused.
    r = client.post("/api/ambulance", json={"origin": "left0A0", "destination": "C2top2"})
    assert r.status_code == 200, r.text

    assert client.post("/api/run/pause", json={"paused": False}).json() == {"paused": False}
    s = client.session.wait_for(lambda s: s["sim_time_s"] > t0 + 20)
    assert s["paused"] is False
    client.post("/api/run/stop")


def test_state_has_the_fields_the_dashboard_draws(client):
    s = _start(client)
    assert s["speed"] == 0 and s["paused"] is False
    assert all(len(v) == 4 and v[3] in (0, 1) for v in s["vehicles"])
    assert s["stats"]["mean_wait_s"] is None or s["stats"]["mean_wait_s"] >= 0
    for sig in s["signals"].values():
        assert sig["queue"] >= 0 and sig["wait_s"] >= 0

    client.post("/api/ambulance", json={"origin": "left0A0", "destination": "C2top2"})
    s = client.session.wait_for(
        lambda s: (
            s["ambulance"] and s["ambulance"]["status"] == "ACTIVE" and s["ambulance"]["driven"]
        )
    )
    amb = s["ambulance"]
    assert amb["time_stopped_s"] >= 0
    assert set(amb["stopped_by"]) >= {"queue", "red_corridor", "other"}
    assert len(amb["route_costs_s"]) == amb["route_version"]
    assert amb["driven"][0] == "left0A0"

    r = client.post("/api/roads/close", json={"edge_id": "A2B2"}).json()
    s = client.session.wait_for(lambda s: s["closures"])
    assert s["closures"][0]["edge_id"] == "A2B2"
    assert s["closures"][0]["time_s"] == r["time_s"]
    client.post("/api/run/stop")


def test_history_samples_every_five_simulated_seconds(client):
    assert client.get("/api/history").json() == {"run_id": None, "samples": []}
    s = _start(client)
    h = client.get("/api/history").json()
    assert h["run_id"] == s["run_id"]
    ts = [x["t"] for x in h["samples"]]
    assert ts[0] == 0 and len(ts) >= 10
    assert all(b - a == 5 for a, b in zip(ts, ts[1:], strict=False))
    assert set(h["samples"][-1]) == {"t", "queued", "speed_kmh", "wait_s", "running", "arrived"}
    client.post("/api/run/stop")


def test_recorded_results_come_from_the_result_files(client):
    from manzil.experiments.runner import REPO_ROOT

    r = client.get("/api/results").json()
    signal = json.loads((REPO_ROOT / "results/phase4/comparison/summary.json").read_text())
    for p in signal["profiles"]:
        for c in signal["controllers"]:
            want = signal["summary"][p][c]["travel_time_mean_s"]["mean"]
            got = r["signal"]["values"][p][c]["travel_time_mean_s"]["mean"]
            assert got == pytest.approx(want, abs=1e-3)
    # Headline numbers of the D3 report, Chapter 9.
    assert r["signal"]["paired"]["light"]["dqn"]["travel_time_mean_s"]["pct_change"] == -11.0
    assert r["signal"]["paired"]["light"]["dqn"]["travel_time_mean_s"]["seeds_better"] == 5
    assert r["routing"]["values"]["medium"]["dynamic"]["amb_travel_time_s"]["mean"] == 145.4
    assert r["corridor"]["values"]["heavy"]["corridor_on"]["amb_travel_time_s"]["mean"] == 127.8
    assert r["vision"]["test"]["finetuned"]["mAP50"] == pytest.approx(0.799, abs=1e-3)
    assert r["counting"][0] == {"group": "all vehicles", "clips": 40, "true": 870,
                                "predicted": 972, "mae": 2.6, "wape": "12.0 %",
                                "exact_clips": 11}  # fmt: skip
    assert "not the live run" in r["note"]
