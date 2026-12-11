# Dashboard v2: live demo screens (W5, 11 Dec 2026)

Screenshots of the redesigned live dashboard (`dashboard/`, served by `manzil/api`). This covers
plan phases 1–4 of the redesign (readable map, dashboard panels, demo helpers, recorded-results tab). It is **not yet**
the five-screen G01–G05 design of Chapter 4: it is still one live screen, plus pause (FR-02).

Every number and colour on these screens comes from a **real SUMO run** through the live API.
Nothing is mocked. The live values are single runs, not experimental results. The controlled
results (5 seeds) are in Chapter 9 of the report and in `results/phase2`–`phase4`.

## How they were produced

1. API started with `.venv\Scripts\python -m manzil.api` (built dashboard in `dashboard/dist`).
2. Screens 01–05: `.venv\Scripts\python dashboard\tools\capture_screens.py OUT_DIR`, which drives
   headless Microsoft Edge (DevTools protocol) at 1920 × 1080, light theme:
   **Demo preset** (DQN, heavy, seed 0, ambulance `left0A0` → `C2top2`, corridor on) → Start →
   2× → Dispatch → Follow → click junction B1 → Space (pause) → select road `B0C0` (two edges ahead
   on the route) → Close road → Space (resume) → 30× until arrival.
3. Screens 06–07: Edge `--headless --screenshot` of the page during a DQN / heavy / seed 0 run
   driven through the API (`POST /api/run/start`, `/api/ambulance`, `/api/roads/close`), at
   1920 × 1080 with `?theme=dark` and at 1366 × 768.

| File | What it shows |
|---|---|
| `01_junction_details.png` | Junction B1 selected: controller, which approaches have green, time in phase, queue, average wait of queued cars. Ambulance just dispatched, A0 green for the ambulance, B0 requested. |
| `02_follow_corridor.png` | "Follow" zoom on the ambulance; corridor labels on the map and the route as junction steps in the Emergency card. |
| `03_paused_close_road.png` | Simulation paused (FR-02) with road B0C0 selected; the road action bar (Close road / set start / set destination). |
| `04_rerouted.png` | After the closure: pop-ups "New route (v2): a road on its route was closed", the new route north through A1 and A2, corridor at A0 and A1. |
| `05_arrived.png` | Arrival summary: travel 2:04 (124 s) against 1:18 empty-road time, 45 s extra delay, 1 stop, 23 s stopped, 0 red lights crossed. Map back to full view; chart markers at dispatch, closure and arrival. |
| `06_dark_theme.png` | Dark theme at 1920 × 1080 during a run with road C1C2 closed (route v2). |
| `07_1366x768.png` | Layout on a 1366 × 768 screen (typical projector), dark theme, after arrival (180 s in that run). |
| `08_recorded_results.png` | **Recorded results** tab (plan phase 4): Chapter 9 results read from the result files through `GET /api/results`, labelled as recorded (5 seeds), not live. Edge headless, 1920 × 2250, `?tab=results&theme=light`. |

The seed-0 scenario of screens 01–05 was run twice with identical clicks and gave the same 124 s
travel time both times.
