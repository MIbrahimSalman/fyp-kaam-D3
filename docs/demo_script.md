# Deliverable III live demo script (about 4 minutes)

Shown at the live-demo slide of the defense deck.
Everything on screen is a live SUMO run; nothing is mocked.

## Before the evaluation (5 minutes)

1. Run `START_DEMO.ps1` (or `.venv\Scripts\python -m manzil.api`), wait for "Uvicorn running on http://127.0.0.1:8000".
2. Open http://127.0.0.1:8000. The page starts in the light theme, which reads best on a projector; the moon button switches to dark. The full-screen button hides the browser bars.
3. Do one quick practice run, then press **Stop** so the page is idle again.
4. Fallback if anything fails: the screenshots in `results/fyp2/dashboard/` (dashboard v2) and `results/phase5/` (first dashboard) show the same scenario.

## The demo (dashboard v2, 11 Dec 2026)

| Step | Do | Say |
|---|---|---|
| 1 | In **Run setup** press **Demo preset** (DQN, Heavy, seed 0, 10×, ambulance left0A0 → C2top2, corridor on). Press **Start simulation**. | "This is the trained DQN controlling all nine junctions under heavy demand. White cars are moving, red cars are stopped; orange and pink roads have queues." |
| 2 | Let it run about 20 seconds. Point at the six numbers at the top and the charts at the bottom. | "These are live totals from SUMO: vehicles queued, average speed, waiting time, trips completed, and zero safety violations." |
| 3 | Click a junction (for example **B1**). | "For any junction we can see who controls it, which direction is green, for how long, and its queue. Every change goes through the safety filter: 10 s minimum green, 3 s yellow, 2 s all-red." |
| 4 | Set speed to **2×**. Press **Dispatch ambulance**. Press **Follow** on the map. | "The ambulance enters in the south-west and must reach the hospital exit in the north-east. Its route, the moving blue line, is computed from live travel times." |
| 5 | Press **Space** (pause). Click a blue road one or two junctions ahead of the ambulance, then **Close road** in the bar that appears. Press **Space** again. | "Now we block a road on its route." |
| 6 | Point at the orange pop-up and **Route: version 2 (re-routed: road closed)**. | "The route is recomputed at once, version 2." |
| 7 | Point at the green ring and the **GREEN FOR AMBULANCE** label, and the junction list in the Emergency card. | "The corridor prepares only the next two junctions. It finishes yellow and all-red first; the ambulance never runs a red light." |
| 8 | Set speed back to **10×**. Wait for the **arrived** card. | "It arrived. Here is its travel time against the empty-road time, its stops, and zero red lights crossed." |
| 9 | Press **Stop**. | "Each run is saved with its configuration, seed and every signal event, so it can be repeated exactly." |

If asked "how much better is it overall?", click the **Recorded results** tab at the top: it shows the Chapter 9 results (5 seeds) read from the result files.

The travel time depends on the exact second the ambulance is dispatched. Do not present the live value as an experimental result; the controlled results (5 seeds) are in Chapter 9 of the report and on the results slides.

## Likely questions

- **Why does the ambulance still stop sometimes?** Vehicles queued in front of it at a green light, or a permissive left turn at the last junction. It is never first in line at a red light at a corridor junction (slide 9).
- **Why not make the whole route green?** It would block cross traffic for minutes; the design limits priority to the next two junctions and 60 s per junction.
- **Is this Lahore?** No, a synthetic 3x3 grid; the Lahore network is the first FYP-II task (slide 14).
- **Why is the DQN unfair to side streets?** It learned to keep long greens; the safety filter's 90 s maximum red bounds it, and a fairness variant is planned.
