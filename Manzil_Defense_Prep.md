# Manzil: Defense Prep (F26-104)

**Contents**

1. [The 15-minute plan](#1-the-15-minute-plan)
2. [Speaker notes, slide by slide](#2-speaker-notes-slide-by-slide)
3. [Running the demo](#3-running-the-demo)
4. [Models, results and all metrics](#4-models-results-and-all-metrics)
5. [Questions the evaluators may ask](#5-questions-the-evaluators-may-ask)
6. [Weak spots: be ready for these](#6-weak-spots-be-ready-for-these)
7. [Jargon explained](#7-jargon-explained)
8. [Where to find things in the report](#8-where-to-find-things-in-the-report)
9. [One-page cheat sheet](#9-one-page-cheat-sheet)

---

## 1. The 15-minute plan

| Part | Slides | Time | Ends at | Suggested speaker |
|---|---|---|---|---|
| Introduction and approach | 1–5 | 3 min | 3:00 | Member 1 |
| Results | 6–11 | 4 min | 7:00 | Member 2 |
| Live demo | 12 | 3 min | 10:00 | Member 3 |
| Wrap-up | 13–15 | 1 min | 11:00 | Member 3 |
| **Questions** | | **4 min** | 15:00 | Everyone |

Talking time is about 8 minutes, plus 3 minutes of demo.

**If you are running late:** shorten slide 3 to one sentence, skip slide 7 (say "the cost is some longer red lights"), and skip slide 11.

**Before you walk in**

- Laptop charged and plugged in.
- Demo server started, browser open at http://127.0.0.1:8000, page idle. If you pulled new code, restart the server first, or the **Recorded results** tab will not load.
- Click the **Recorded results** tab once to check it shows charts, then click **Live simulation** again.
- Report PDF ([F26-104_Deliverable-3_Report.pdf](F26-104_Deliverable-3_Report.pdf)) open.
- Slides ([Manzil_FYP_Defense.pptx](Manzil_FYP_Defense.pptx)) open.
- Close notifications and other apps.

---

## 2. Speaker notes, slide by slide

Say these in your own words. Reading them word for word sounds rehearsed.

### Slide 1: Title (20 s)

> "Assalam o alaikum. We are group F26-104, and our project is Manzil: Intelligent Traffic and Emergency Routing. I am ___, with ___ and ___, supervised by Miss Umm-e-Ammarah."

### Slide 2: Problem and solution (40 s)

> "Most traffic signals run on fixed timings planned in advance. So you often see a long queue waiting at red while the other road is empty. For an ambulance this is worse, and the shortest road may also be the most crowded one.
>
> Manzil has three answers: signals that react to live queues, ambulance routes based on travel time instead of distance, and a green corridor that clears the way just ahead of the ambulance. All of it is tested in simulation. We do not control any real signals."

### Slide 3: Objectives (30 s)

> "We set eight objectives. Six are implemented. Two are partial: our road network is still a test grid and not yet a Lahore map, and our dashboard is one screen out of the five we designed. Both are planned for FYP-II."

### Slide 4: Pipeline (45 s)

> "Every simulated second the system does four things. It observes queues and signal states from SUMO, our traffic simulator. If an ambulance is out, it checks the route against current travel times. Then the signal controller and the green corridor each request the green light they want. Finally a safety filter decides.
>
> This last point is important. Nothing can change a light directly, not even the AI. Every change goes through minimum green, yellow and all-red."

### Slide 5: Data and methodology (45 s)

> "We tested on a 3 by 3 grid with nine signals, under light, medium, heavy and uneven traffic.
>
> To compare fairly, every controller faces exactly the same vehicles. We use random seeds for this, and the seeds we report results on were never used for training or tuning.
>
> Separately, for vision, we fine-tuned a YOLO11s detector on about ten thousand images and tested it on forty traffic videos it had never seen."

### Slide 6: Signal control results (45 s)

> "We compared three controllers. Fixed-time is a normal timer, which we tuned for each traffic level so that it is a strong baseline. Adaptive is a rule that favours the longer queue. DQN is a reinforcement learning model that learned by trial and error.
>
> The DQN gave the shortest travel time at every traffic level, 9 to 11 percent better than fixed-time, on all five test runs."

### Slide 7: The trade-off (35 s)

> "The DQN also cut waiting time by 24 to 40 percent. But there is a cost: sometimes one direction waits longer on red, up to about 75 seconds on average instead of 55. Our safety filter never lets it pass 90 seconds."

### Slide 8: Emergency routing (40 s)

> "Here we slowed down one road on the ambulance's route to walking pace. With a route fixed at the start, the ambulance drives straight into it. With live routing, it goes around. Travel time drops by about half: 309 to 145 seconds in medium traffic, and 588 to 302 in heavy traffic."

### Slide 9: Green corridor (55 s)

> "The green corridor turns the next two junctions green just before the ambulance arrives, then returns them to normal. The ambulance still obeys red lights, so the time saved comes only from the corridor.
>
> It cut travel time by 34 percent in medium and 59 percent in heavy traffic, while queues for other drivers grew only 2 to 3 percent.
>
> One honest note: we chose the final 5-second setting using these same test runs, so treat it as an early estimate. The version before that change already gave 34 and 57 percent."

### Slide 10: Vehicle detection (45 s)

> "For vision, YOLO finds the vehicles, ByteTrack follows each one across frames, and we count them as they cross a line. In this picture red boxes are stopped vehicles.
>
> Fine-tuning raised the detection score, mAP50, from 0.752 to 0.799. The counting error is about 12 percent. Our weakest class is trucks, because we had very few truck examples to train on."

### Slide 11: Safety and testing (35 s)

> "We had zero safety violations in every reported run, checked by a separate monitor. We have 147 automated tests, all passing. Thirteen of our twenty functional requirements are fully done.
>
> Testing also helped us find a real bug, where after rerouting the corridor skipped the junction right in front of the ambulance. We fixed it."

### Slide 12: Live demo (3 min)

> "Now we will show it running live."

Follow [section 3](#3-running-the-demo).

### Slide 13: Discussion (30 s)

> "To be clear about our claims: in simulation, we have shown that the learned controller, live routing and the green corridor each give real improvements. We have not shown this on Lahore roads, or on Lahore video."

### Slide 14: Future work (25 s)

> "In FYP-II we will move to a real Lahore road network with a hospital, add local video with rickshaws, run a more thorough evaluation, and complete the dashboard."

### Slide 15: Questions (5 s)

> "Thank you. We are happy to take your questions."

---

## 3. Running the demo

### Before the evaluation

1. Open PowerShell in the project folder.
2. Run `.\START_DEMO.ps1`
   (if blocked: `powershell -ExecutionPolicy Bypass -File .\START_DEMO.ps1`)
3. Wait for "Uvicorn running on http://127.0.0.1:8000".
4. Open http://127.0.0.1:8000. It opens in the light theme, which is easiest to see on a projector. Press the full-screen button (top right).
5. Practise once, then press **Stop**. Leave the PowerShell window open.

**Practise this at least three times before the day.**

### During the demo

| Step | Do this | Say this |
|---|---|---|
| 1 | Press **Demo preset**, then **Start simulation**. | "This is our trained DQN controlling all nine junctions in heavy traffic. It is a live simulation, nothing is pre-recorded." |
| 2 | Wait about 20 seconds. Point at the map, then the numbers at the top, then the charts at the bottom. | "White cars are moving, red cars are stopped. Up here are live totals: queue, speed, waiting, trips completed and zero safety violations." |
| 3 | Click junction **B1** on the map. | "For any junction we can see which direction is green, for how long, and its queue. Every change goes through the safety filter." |
| 4 | Click **2×**. Press **Dispatch ambulance**, then **Follow** on the map. | "An ambulance enters bottom-left and must reach the hospital top-right. The moving blue line is its route." |
| 5 | Press **Space** to pause. Click a **blue road one or two junctions ahead** of the ambulance. Press **Close road** in the bar that appears. Press **Space** to resume. | "Now we block a road on its route." |
| 6 | Point at the orange pop-up and **Route: version 2**. | "It found a new route at once." |
| 7 | Point at the green **GREEN FOR AMBULANCE** label and the junction list on the right. | "This junction turned green just for the ambulance. The next one is already requested." |
| 8 | Click **10×**. Wait for the green **arrived** card. | "It arrived. Here is its travel time compared with an empty road, and zero red lights crossed." |
| 9 | Press **Stop**. | "Every run is saved, so it can be repeated exactly." |
| 10 | *(If there is time.)* Click the **Recorded results** tab at the top. | "That was one live run. These are our measured results, read straight from our result files: the averages of five test seeds, the same numbers as Chapter 9 of the report." |

Pausing gives you time to talk. While paused, nothing moves, but you can still close roads and dispatch.

### The Recorded results tab

It is the second tab in the top bar, next to **Live simulation**. It shows the Chapter 9 numbers as charts. It reads them from the saved result files, so it computes nothing new and works even if no simulation is running. The banner at the top says so: "Means of 5 evaluation seeds (0-4), not the live run."

Switching tabs does not stop a live run; it keeps going in the background. Click **Live simulation** to go back.

There are four cards, top to bottom:

| Card | What it shows | Use it when they ask |
|---|---|---|
| **Signal control: three controllers, same traffic** | Bars for fixed-time, adaptive and DQN at each traffic level (light, medium, heavy, uneven); the whiskers show the spread between seeds. The buttons above the chart switch the measure: **Travel time**, **Waiting time**, **Queue**, **Longest red**. The table below gives the change against fixed-time and how many seeds were better (e.g. "−11.0 % 5/5 seeds"). | "How much better is the DQN?", "Did it win every time?", "What is the cost?" (press **Longest red**) |
| **Ambulance routing around a slowed road** | Ambulance travel time with a fixed route vs live routing: about −53 % (medium) and −49 % (heavy). The table: time stopped, number of stops, and the network queue during the mission. | "How much faster is the ambulance?" |
| **Green corridor** | The same trip with the corridor off and on: −34 % (medium) and −59 % (heavy), plus the same table. Its subtitle says the 5 s setting was chosen on the same seeds, so it is an early estimate. | "Does the corridor help?", "Does it hurt normal traffic?" (the network queue row) |
| **Vehicle detection and counting** | Precision, recall, mAP50 and mAP50-95 for pretrained vs fine-tuned YOLO11s; a per-class table (car, bus, truck, and motorcycle on COCO); the counting numbers (counted vs true, mean error per clip, WAPE). | "What is your accuracy?", "Why are trucks poor?", "How good is the counting?" |

**Do not** quote the live travel time as a result. Say: "This is one live run. Our measured results are the averages on the slides", and open the **Recorded results** tab.

### If something goes wrong

| Problem | Fix |
|---|---|
| Page does not load | Check the PowerShell window is still running. Restart `.\START_DEMO.ps1`. |
| Buttons greyed out | A run is already active, or none has started. Press **Stop**, then **Start simulation**. |
| DQN shows "unavailable" | Use **Rule-adaptive** and continue. |
| **Recorded results** tab shows an error | The server is running old code. Stop it (Ctrl+C in PowerShell) and run `.\START_DEMO.ps1` again. |
| The simulation will not start, but the page loads | Open the **Recorded results** tab and talk through the measured numbers. It does not need a simulation. |
| Everything fails | Show slide 12 and the pictures in `results/fyp2/dashboard/` (`08_recorded_results.png` is the results tab). Say "Here is a recorded run of the same scenario." |

---

## 4. Models, results and all metrics

### Summary

| Model / method | Trained by us? | What it does | Headline result |
|---|---|---|---|
| **YOLO11s (fine-tuned)** | Yes | Detects car, bus, truck, motorcycle | mAP50 **0.799** (from 0.752) |
| **Double DQN** | Yes, from scratch | Chooses which signal phase is green | **9–11 %** shorter travel time |
| YOLO11s (pretrained on COCO) | No | Baseline for comparison | mAP50 0.752 |
| ByteTrack | No (tracking algorithm) | Follows each vehicle across frames | Used in counting: **12 %** count error |
| Rule-adaptive controller | No (rules, parameters tuned) | Picks the phase with most pressure | **2–21 %** less waiting |
| Fixed-time controller | No (timings tuned) | Normal timer; the baseline | Reference |
| Dijkstra / A* | No (algorithms) | Ambulance routing | **49–53 %** faster around an obstruction |

**So we trained two models: the YOLO11s detector and the DQN.**

### Model 1: YOLO11s vehicle detector

**Training:** fine-tuned from COCO weights, 50 epochs (best was epoch 40), image size 640, batch 32, on 2 × Tesla T4 GPUs on Kaggle, 1.8 hours. File size 19 MB.

**Data**

| Split | Images | Source |
|---|---|---|
| Train | 10,567 | 7,365 UA-DETRAC + 3,202 COCO motorcycle images |
| Validation | 1,167 | 867 UA-DETRAC + 300 COCO |
| Test | 5,625 | UA-DETRAC, 40 sequences never seen |
| Motorcycle test | 159 | COCO |

**Overall results (UA-DETRAC test)**

| Metric | Pretrained | **Fine-tuned** | Change |
|---|---|---|---|
| Precision | 0.748 | **0.889** | up |
| Recall | 0.769 | **0.729** | slightly down |
| F1 score * | 0.758 | **0.801** | up |
| mAP50 | 0.752 | **0.799** | up |
| mAP50-95 | 0.530 | **0.586** | up |

\* F1 is not printed in the report. It is calculated from the precision and recall above.

**Per class (fine-tuned, pretrained in brackets)**

| Class | Precision | Recall | mAP50 | mAP50-95 |
|---|---|---|---|---|
| Car | 0.945 (0.907) | 0.861 (0.807) | **0.924** (0.875) | 0.671 (0.605) |
| Bus | 0.876 (0.817) | 0.863 (0.843) | **0.918** (0.859) | 0.659 (0.593) |
| Truck | 0.845 (0.521) | 0.463 (0.655) | **0.555** (0.522) | 0.427 (0.391) |
| Motorcycle (COCO test) | 0.682 (0.826) | 0.708 (0.658) | **0.749** (0.761) | 0.479 (0.509) |

Speed: about 6.8 ms per image on a T4 GPU.

### Counting and queue estimation (YOLO + ByteTrack)

Tested on 40 videos, 56,340 frames.

| Vehicles | True count | Our count | MAE per clip | WAPE | Clips exactly right |
|---|---|---|---|---|---|
| **All** | 870 | 972 | **2.60** | **12.0 %** | 11 / 40 |
| Car + bus + truck | 870 | 933 | 1.62 | 7.5 % | 15 / 40 |
| Car | 800 | 852 | 1.35 | 6.8 % | 17 / 40 |
| Bus | 61 | 77 | 0.40 | 26.2 % | 31 / 40 |
| Truck | 9 | 4 | 0.17 | 77.8 % | 35 / 40 |

- RMSE (all vehicles): 3.78
- We mostly **over**-count (bias +2.55).
- Queue estimate error: **0.80 vehicles** per frame.
- There are 39 motorcycle counts, but this dataset does not label motorcycles, so we cannot check them.

### Model 2: Double DQN signal controller

**Setup**

| Item | Value |
|---|---|
| Network | 26 inputs → 128 → 128 → 4 outputs |
| Sharing | One network used by all 9 junctions |
| Input (state) | Queues, vehicle counts, waiting times per approach, current phase, pressure, time in green |
| Output (action) | Which phase should be green |
| Reward | Penalty for queues (weight 1.0), waiting (0.5), starving a direction (2.0), switching (0.5) |
| Decision every | 5 seconds |
| Training | 200 episodes of 30 simulated minutes; 17 minutes on a CPU |
| Learning rate / discount (γ) | 0.0005 / 0.95 |
| Replay buffer / batch | 100,000 / 128 |
| Exploration (ε) | 1.0 down to 0.05 over 20,000 steps |
| Best checkpoint | Episode 180 |

**Seeds:** training 1001–1200, model selection 100–101, final testing 0–4.

**Results (mean of 5 test seeds)**

| Demand | Travel time: Fixed | Adaptive | **DQN** | DQN vs fixed |
|---|---|---|---|---|
| Light | 98.8 s | 99.3 s | **87.9 s** | −11.0 % |
| Medium | 109.0 s | 104.3 s | **98.6 s** | −9.5 % |
| Heavy | 172.9 s | 175.7 s | **155.7 s** | −10.0 % |
| Uneven | 118.5 s | 121.6 s | **108.0 s** | −8.9 % |

| Demand | Waiting: Fixed | Adaptive | **DQN** | Longest red: Fixed → DQN |
|---|---|---|---|---|
| Light | 23.1 s | 22.7 s | **13.8 s** (−40 %) | 30 → 76 s |
| Medium | 30.3 s | 23.9 s | **20.1 s** (−34 %) | 35 → 62 s |
| Heavy | 75.9 s | 67.8 s | **57.4 s** (−24 %) | 55 → 74 s |
| Uneven | 37.3 s | 34.9 s | **26.1 s** (−30 %) | 55 → 75 s |

Vehicles served (throughput) stayed about the same; +0.6 % on heavy.

### Ambulance routing (corridor off, one road obstructed)

| Demand | Fixed route | Live routing | Improvement |
|---|---|---|---|
| Medium | 309.0 s | 145.4 s | −53 % |
| Heavy | 587.8 s | 302.0 s | −49 % |

### Green corridor

| Demand | Travel time off → on | Time stopped off → on | Stops off → on | Other traffic queue |
|---|---|---|---|---|
| Medium | 155.8 → 102.6 s (−34 %) | 45.2 → 4.4 s | 4.2 → 1.2 | +2.5 % |
| Heavy | 313.6 → 127.8 s (−59 %) | 173.2 → 12.4 s | 10.2 → 2.8 | +3.0 % |

---

## 5. Questions the evaluators may ask

You have about 4 minutes for questions, so answer in two or three sentences and stop.

### General

**Q: What is your project in one line?**
A simulation-based system that controls traffic signals using live traffic data and helps an ambulance get through faster.

**Q: What is new or your contribution?**
We did not invent a new algorithm. Our contribution is putting detection, three signal controllers, ambulance routing and a green corridor into one reproducible system, with a safety layer, and measuring each one against a fair baseline.

**Q: Why is this useful for Pakistan?**
Signals here mostly run on fixed timings and ambulances get stuck in traffic. This lets us test ideas safely in simulation before anyone touches a real signal. It links to UN Sustainable Development Goal 11, sustainable cities.

**Q: Can this be deployed on real roads?**
Not yet. It would need a calibrated real map, cameras, hardware integration, safety certification, permission from authorities and field trials. It is a research prototype.

**Q: Who did what?**
*(Agree on this beforehand. Each person should name their part and be able to explain it.)*
- Member 1: ______
- Member 2: ______
- Member 3: ______

### Simulation

**Q: What is SUMO and why use it?**
An open-source traffic simulator that models every vehicle individually. It lets us control signals from Python and repeat the exact same traffic, which is impossible on real roads.

**Q: Why a synthetic grid and not Lahore?**
We wanted to build and verify everything on a controlled network first. The code reads any SUMO map, so Lahore needs map cleanup rather than new code. It is the first FYP-II task.

**Q: How do you generate traffic?**
Vehicles arrive randomly (a Poisson process) on each entry road: 200 per hour in light, 400 in medium, 600 in heavy, and 800 versus 100 in uneven. A seed fixes the randomness.

**Q: What is a seed and why five?**
A number that fixes the random traffic so it can be repeated. Five lets us see variation between runs. The full plan is ten, in FYP-II.

**Q: Is the improvement statistically significant?**
We compare the same seeds in pairs and report 95 % confidence intervals. For the DQN the intervals stay clearly below zero and it won on 5 of 5 seeds at every demand level. Five is still a small sample.
*Show:* **Recorded results** tab → Signal control. The table under the chart shows "5/5 seeds" for the DQN at every level. (The 95 % ranges are in the report, Chapter 9, not in the tab.)

### Signal control and DQN

**Q: What is reinforcement learning?**
The model tries actions, gets a reward or penalty, and learns which action is best in each situation.

**Q: What are the state, action and reward?**
State: queues, vehicles, waiting times and current phase at one junction (26 numbers). Action: which phase to make green. Reward: a penalty for queues, waiting, leaving a direction on red too long, and switching too often.

**Q: Why DQN and not PPO or another method?**
The actions are a small, fixed set of phases, which suits DQN well. It is simple and could be trained on a CPU. We did not compare it with PPO.

**Q: Why Double DQN?**
Normal DQN tends to overestimate how good an action is. Double DQN uses one network to pick the action and another to score it, which reduces that.

**Q: What does parameter sharing mean?**
All nine junctions use the same neural network, each with its own local input. Training is faster because every junction's experience teaches the same model.

**Q: Do the junctions communicate?**
Not directly. Each one sees the queues on its incoming and outgoing lanes, so it reacts to its neighbours indirectly.

**Q: How do you know it is not overfitting?**
We test on seeds it never saw during training or model selection. But the demand *types* are the same, so we have not shown it works on new patterns or a new map. That is planned.

**Q: What is your DQN's accuracy?**
A controller has no accuracy, because there is no single correct answer. We measure it by its effect: travel time, waiting time and queues.

**Q: How does the adaptive controller work?**
For each phase it computes a pressure score: vehicles waiting to enter minus vehicles already queued on the exit, plus a bonus for how long they have waited. It switches to a phase that scores clearly higher.

**Q: Why is adaptive sometimes worse than fixed-time?**
It switches much more often (1,535 times against 648 in heavy traffic), and every switch loses 5 seconds to yellow and all-red. That is our likely explanation; we did not test it separately.

**Q: Is your fixed-time baseline weak on purpose?**
No. We tuned a separate plan for each demand level on separate seeds.

**Q: What if the AI makes a wrong or dangerous decision?**
It cannot. It only requests a phase. The safety filter enforces 10 s minimum green, 3 s yellow and 2 s all-red, and a separate monitor checks every state. If the model fails, the junction holds its current safe phase.

### Ambulance routing and corridor

**Q: Which routing algorithm?**
A*, checked against Dijkstra. Both give the same cheapest route; A* is guided toward the destination.

**Q: What is the cost of a road?**
Time in seconds: driving time, plus time to clear the queue, plus an average signal delay. A closed road costs infinity.

**Q: When does it reroute?**
Immediately if a road closes. Otherwise only if the new route saves more than 10 s for 10 s in a row, and at least 30 s after the last change, so it does not keep flipping.

**Q: How does the green corridor work?**
It watches the next two junctions on the route. When the ambulance is about 15 s away, plus time to clear the queue, it takes over the junction and requests green. After the ambulance passes, it returns control. It holds a junction for at most 60 s.

**Q: Why not make the whole route green?**
It would block cross traffic for minutes for no benefit.

**Q: Why does the ambulance still stop sometimes?**
Vehicles ahead of it are still clearing, or it waits to turn inside a junction. In our measurements it was never first in line at a red light on a corridor junction.

**Q: How do you detect the ambulance?**
We do not detect it from video. In the simulation we dispatch it, so its position is known. In reality this would come from GPS.

**Q: What about two ambulances at once?**
We support one at a time. Handling conflicts between two is outside our scope.

**Q: Does it hurt normal traffic?**
Slightly. Queues rose 2.5 to 3 %, which is within normal variation between runs.
*Show:* **Recorded results** tab → Green corridor, the row "Network queue during mission".

### Computer vision

**Q: Why YOLO11s?**
It detects in one pass so it is fast, and the small version is a good balance of speed and accuracy: about 6.8 ms per image.

**Q: What is your model's accuracy?**
For detectors we use mAP instead of accuracy. Our mAP50 is 0.799 and mAP50-95 is 0.586, with precision 0.889 and recall 0.729.
*Show:* **Recorded results** tab → Vehicle detection and counting. It has the pretrained vs fine-tuned bars and the per-class table.

**Q: Why not just report accuracy?**
In detection there are countless "empty" areas that are correctly ignored, so accuracy is meaningless. Precision, recall and mAP are the standard.

**Q: Why did recall go down after fine-tuning?**
The model became more careful: far fewer false detections (precision 0.75 to 0.89) at the cost of missing a few more. Most of the drop is trucks.

**Q: Why are trucks so poor?**
Too few examples. In the UA-DETRAC training data there are only 274 truck boxes (its "others" category) against 48,463 cars. COCO adds some more, but those are not from traffic cameras.

**Q: How would you improve it?**
More truck and local images, balancing the classes, and labelling Lahore footage.

**Q: How did you avoid data leakage?**
We split by whole video sequences, so frames from one video never appear in both training and testing.

**Q: How did you get the true counts?**
The dataset gives every vehicle an ID. We ran those true tracks through the same counting code, so the difference is only detection and tracking error.

**Q: UA-DETRAC is not Pakistani traffic. Will it work in Lahore?**
We have not tested that, and we expect it to be worse, especially for rickshaws. Local data is FYP-II work.

**Q: Does the video feed into the simulation?**
No. They are evaluated separately. Connecting them is a planned FYP-II study.

### Software and testing

**Q: What technologies did you use?**
Python, SUMO, PyTorch, Ultralytics YOLO, FastAPI for the backend, React and TypeScript for the dashboard.

**Q: Where is your database?**
Results are currently saved as JSON and CSV files for each run. The dashboard's **Recorded results** tab reads those files directly. The database is designed in the report and planned for FYP-II.

**Q: How did you test it?**
147 automated tests, mostly running real simulations, and 13 documented test cases in Chapter 7.

**Q: Can you reproduce your results?**
Yes. Each run records its settings, seed and software versions, and the same seed gives identical numbers.

**Q: What was the hardest problem?**
After a reroute, the green corridor skipped the junction right in front of the ambulance, because the simulator still counted roads already driven. We found it by logging why the ambulance stopped each second.

**Q: What would you do differently?**
Test on more routes and seeds from the start, and collect local video earlier.

---

## 6. Weak spots: be ready for these

If an evaluator finds one, agree calmly and say what you will do. Do not argue.

| Weak spot | What to say |
|---|---|
| The corridor's 5 s setting was chosen on the test seeds. | "Yes, so we call it an early estimate. The earlier version already gave 34 % and 57 %. We will confirm on new seeds." |
| That 5 s setting breaks the 10 s minimum green in your design. | "It is a deliberate exception for the ambulance only. Yellow and all-red are never shortened, and it is stated in the report." |
| Only 5 seeds, not the 10 in your methodology. | "Correct. Ten is planned for FYP-II." |
| One synthetic map and one ambulance route. | "These results hold for this test network only. Lahore is next." |
| The DQN was trained only once. | "So we don't know how much it varies between training runs. That is planned." |
| DQN makes some directions wait longer. | "That is the trade-off. The 90 s guard limits it, and we plan a fairness term." |
| Seven requirements are not fully done. | "In the report, six are partial, such as export and pause, and one is planned. We have since added pause, which you saw in the demo." |
| The **Recorded results** tab is not in the report. | "We added it after the report. It only displays the Chapter 9 numbers from our saved result files; it computes nothing new." |
| Corridor is missing the downstream-capacity check. | "Not implemented yet. It is in the FYP-II plan." |
| Recovery time (8.6 s and 13.8 s). | "These cover only junctions that recovered before the ambulance arrived. We need to extend that measurement." |
| The report says the corridor reduced time by a "further" 34–59 %. | "Routing and corridor were measured in separate experiments, so the percentages should not be added together." |
| You mentioned other datasets or trackers (BDD100K, DeepSORT) earlier. | "We used UA-DETRAC with COCO, and ByteTrack. We did not run that comparison." |

**If you don't know an answer:** "We have not tested that, but we would approach it by..." Never invent a number.

---

## 7. Jargon explained

### Traffic and simulation

| Term | Simple meaning |
|---|---|
| **SUMO** | Free traffic simulator. Stands for Simulation of Urban MObility. |
| **TraCI / libsumo** | The connection that lets Python control SUMO while it runs. |
| **Phase** | One signal setting, e.g. north-south green. |
| **Cycle** | One full round of all phases. |
| **All-red** | A short moment when every direction is red, to empty the junction. |
| **Minimum green** | The shortest time a light must stay green. |
| **Max red / starvation** | The longest a direction waits; starvation means it waits far too long. |
| **Fixed-time control** | Signals on a timer. |
| **Adaptive control** | Signals that change according to traffic. |
| **Pressure** | Queue waiting to enter minus queue on the road it would go to. |
| **Signal preemption** | Changing signals specially for an emergency vehicle. |
| **Green corridor** | Lights turning green one after another ahead of the ambulance. |
| **Look-ahead** | How many junctions ahead are prepared (we use 2). |
| **Queue** | Vehicles stopped and waiting. |
| **Waiting time** | Time a vehicle spends nearly stopped. |
| **Throughput** | Number of vehicles that finish their trip. |
| **Travel time** | Time from start to destination. |
| **Free flow** | Driving with empty roads. |
| **Demand profile** | How much traffic we generate. |
| **Warm-up** | Time at the start that is not measured, so roads can fill up. |
| **Seed** | Number that fixes the randomness so a run can be repeated. |
| **Teleport** | SUMO removing a hopelessly stuck vehicle; a sign of gridlock. |
| **OSM (OpenStreetMap)** | Free online world map we will import Lahore from. |

### Machine learning

| Term | Simple meaning |
|---|---|
| **RL (reinforcement learning)** | Learning by trial and error with rewards. |
| **MDP** | The formal description of an RL problem: states, actions, rewards. |
| **MARL** | Reinforcement learning with several agents. |
| **State / action / reward** | What the model sees / what it does / how well it did. |
| **DQN** | A neural network that estimates how good each action is. |
| **Double DQN** | A DQN that avoids overestimating, using two networks. |
| **Parameter sharing** | All junctions use the same network. |
| **Action mask** | Blocking actions that are not allowed right now. |
| **Replay buffer** | Memory of past experiences the model learns from. |
| **Epsilon (ε)** | How often the model tries a random action to explore. |
| **Discount (γ)** | How much future rewards matter. |
| **Episode** | One training run of the simulation. |
| **Epoch** | One full pass through all training images. |
| **Checkpoint** | A saved copy of the model. |
| **Pretrained** | Already trained by someone else on a big dataset. |
| **Fine-tuning** | Continuing that training on our own data. |
| **Baseline** | The simple method we compare against. |
| **Overfitting** | Memorising training data and failing on new data. |
| **Held-out data** | Data kept aside, used only for testing. |

### Computer vision and metrics

| Term | Simple meaning |
|---|---|
| **CV** | Computer vision: getting information from images. |
| **YOLO** | "You Only Look Once", a fast object detector. YOLO11s is the small version. |
| **ByteTrack** | Follows the same vehicle from frame to frame. |
| **MOT** | Multiple object tracking. |
| **UA-DETRAC** | Public dataset of traffic camera videos. |
| **COCO** | Large public dataset of everyday objects. |
| **IoU** | How much a predicted box overlaps the true box (1 = perfect). |
| **Precision** | Of the vehicles we detected, how many were real. |
| **Recall** | Of the real vehicles, how many we detected. |
| **F1** | A single score combining precision and recall. |
| **mAP50** | Overall detection score; a box counts if it overlaps at least 50 %. |
| **mAP50-95** | The same, averaged over stricter overlaps. Always lower. |
| **IDF1** | A score for how well a tracker keeps the same ID on a vehicle. |
| **MAE** | Average size of the error. "Off by 2.6 vehicles." |
| **RMSE** | Like MAE but punishes big errors more. |
| **WAPE** | Total error as a percentage of the true total. |
| **Bias** | Whether we tend to count too high or too low. |
| **Queue proxy** | An estimate of the queue by counting stopped vehicles. |
| **Confidence interval (95 % CI)** | The range the true value probably lies in. |

### Algorithms and software

| Term | Simple meaning |
|---|---|
| **Dijkstra** | Finds the cheapest path. |
| **A\*** | Dijkstra with a hint pointing toward the destination, so it is faster. |
| **Admissible heuristic** | A hint that never overestimates, so A* still finds the best path. |
| **API** | The way two programs talk to each other. |
| **FastAPI** | Python tool for building our backend. |
| **React** | Tool for building the dashboard in the browser. |
| **WebSocket** | A live connection that streams updates to the dashboard. |
| **SRS** | Software Requirement Specification (Chapter 4). |
| **FR / NFR** | Functional requirement (what it does) / non-functional (how well). |
| **TC** | Test case. |
| **Use case** | One thing a user does with the system. |
| **ER diagram** | A picture of the database tables and their links. |
| **Sequence diagram** | Shows which part talks to which, in order. |
| **Traffic state contract** | The agreed data format that all parts use to describe traffic. |
| **Reproducibility** | Running it again gives the same result. |

---

## 8. Where to find things in the report

Page numbers are the ones your **PDF reader** shows (type them into the page box).

| If they ask about | Section | PDF page |
|---|---|---|
| Problem statement | 2.2 | 19 |
| Objectives | 2.4 | 20 |
| Scope | 2.5 | 21 |
| SDG | 2.6 | 22 |
| Literature review | 3.2 | 26 |
| Literature summary table | 3.3 | 33 |
| Functional requirements | 4.2 | 40 |
| Non-functional requirements | 4.4 | 43 |
| Use case diagram | 4.6 | 45–46 |
| Screen designs | 4.8 | 51 |
| Database / ER diagram | 4.9 | 55 |
| Risks | 4.10 | 59 |
| Methodology workflow | 5.1 | 62 |
| Fixed-time, adaptive, RL formulas | 5.4 | 65–67 |
| Routing | 5.5 | 68 |
| Green corridor | 5.6 | 70 |
| Architecture diagram | 6.1 | 79 |
| Class diagram | 6.5 | 89 |
| Sequence diagrams | 6.6 | 90–92 |
| Corridor state diagram | 6.7.1 | 92 |
| Implementation | 7.1 | 101 |
| DQN training graph | 7.1.4 | 105 |
| Test cases | 7.2 | 108–122 |
| Requirement status | Table 7.20 | 123–124 |
| User manual | Chapter 8 | 125 |
| **Detection results** | 9.2 | **131** |
| **Counting results** | 9.3 | **132** |
| **Signal control results** | 9.4 | **133** |
| **Routing results** | 9.5 | **135** |
| **Corridor results** | 9.6 | **136** |
| Discussion and limitations | 9.7 | 138 |
| Objective status | Table 10.1 | 141 |
| FYP-II plan | Table 10.2 | 142 |

---

## 9. One-page cheat sheet

**Pitch:** Simulation-based smart traffic signals plus faster ambulance trips.

| Number | Meaning |
|---|---|
| **9–11 %** | DQN shorter travel time |
| **24–40 %** | DQN less waiting |
| **49–53 %** | Live routing, faster ambulance |
| **34–59 %** | Green corridor, faster ambulance |
| **0.799** | YOLO mAP50 (was 0.752) |
| **0.586** | YOLO mAP50-95 (was 0.530) |
| **0.889 / 0.729** | Precision / recall |
| **12 %** | Counting error |
| **147** | Tests, all passing |
| **0** | Safety violations |

**Timing rules:** minimum green 10 s, yellow 3 s, all-red 2 s, max red 90 s, corridor minimum 5 s.

**Network:** 3×3 grid, 9 signals.

**Models trained:** two (YOLO11s detector, Double DQN).

**Dashboard:** two tabs. **Live simulation** is the demo. **Recorded results** shows these numbers as charts (5 seeds, from the result files). Use it whenever someone asks "how much better?" or "what is your accuracy?".
