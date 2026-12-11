"""Click through the dashboard demo in headless Edge and save screenshots (W5 visual check).

Drives Microsoft Edge through the DevTools protocol: Demo preset -> Start -> 2x -> Dispatch
ambulance -> Follow -> click junction B1 -> Space (pause) -> select a road two edges ahead on the
ambulance's route -> Close road -> Space (resume) -> 30x until the ambulance arrives -> Stop.
Every value on screen comes from the live SUMO run.

Usage (the API must be running on http://127.0.0.1:8000, e.g. via START_DEMO.ps1)::

    .venv\\Scripts\\python dashboard\tools\\capture_screens.py OUT_DIR [EDGE_EXE]

Writes junction.png, follow.png, paused_select.png, rerouted.png, arrived.png to OUT_DIR.
"""

import asyncio
import base64
import json
import subprocess
import sys
import tempfile
import time
import urllib.request

import websockets

SHOTS = sys.argv[1]
EDGE = (
    sys.argv[2]
    if len(sys.argv) > 2
    else r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
)


async def main():
    proc = subprocess.Popen(
        [
            EDGE,
            "--headless=new",
            "--disable-gpu",
            "--remote-debugging-port=9333",
            f"--user-data-dir={tempfile.mkdtemp(prefix='manzil_edge_')}",
            "--window-size=1920,1080",
            "about:blank",
        ]
    )
    try:
        for _ in range(50):
            try:
                tabs = json.load(urllib.request.urlopen("http://127.0.0.1:9333/json"))
                page = next(t for t in tabs if t["type"] == "page")
                break
            except Exception:
                time.sleep(0.2)
        async with websockets.connect(page["webSocketDebuggerUrl"], max_size=50_000_000) as ws:
            n = 0

            async def cmd(method, **params):
                nonlocal n
                n += 1
                await ws.send(json.dumps({"id": n, "method": method, "params": params}))
                while True:
                    msg = json.loads(await ws.recv())
                    if msg.get("id") == n:
                        return msg.get("result", {})

            async def js(expr):
                r = await cmd(
                    "Runtime.evaluate", expression=expr, awaitPromise=True, returnByValue=True
                )
                return r.get("result", {}).get("value")

            async def shot(name):
                r = await cmd("Page.captureScreenshot", format="png")
                open(f"{SHOTS}/{name}.png", "wb").write(base64.b64decode(r["data"]))
                print("shot", name)

            def click_text(text):
                return js(f"""(() => {{ const b = [...document.querySelectorAll('button')]
                    .find(x => x.textContent.trim().includes({json.dumps(text)}) && !x.disabled);
                    if (!b) return 'missing: ' + {json.dumps(text)};
                    b.click(); return 'ok'; }})()""")

            await cmd(
                "Emulation.setDeviceMetricsOverride",
                width=1920,
                height=1080,
                deviceScaleFactor=1,
                mobile=False,
            )
            await cmd("Page.navigate", url="http://127.0.0.1:8000/?theme=light")
            await asyncio.sleep(3)
            print(await click_text("Demo preset"))
            await asyncio.sleep(0.3)
            print(await click_text("Start simulation"))
            await asyncio.sleep(12)  # 10x: about 2 simulated minutes
            print(await click_text("2×"))
            print(await click_text("Dispatch ambulance"))
            await asyncio.sleep(4)
            print(await click_text("Follow"))
            await asyncio.sleep(2)
            await shot("follow")
            # click junction B1 via its hit circle
            print(
                await js("""(() => { const c = [...document.querySelectorAll('circle.hit-tls')]
                .find(x => x.querySelector('title').textContent.includes('B1'));
                c.dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'ok'; })()""")
            )
            await asyncio.sleep(0.7)
            await shot("junction")
            # space to pause
            await cmd(
                "Input.dispatchKeyEvent",
                type="keyDown",
                code="Space",
                key=" ",
                windowsVirtualKeyCode=32,
            )
            await cmd(
                "Input.dispatchKeyEvent",
                type="keyUp",
                code="Space",
                key=" ",
                windowsVirtualKeyCode=32,
            )
            await asyncio.sleep(1)
            # select a road on the remaining route: pick the road two after the ambulance's
            road = await js("""fetch('/api/state').then(r => r.json()).then(s => {
                const a = s.ambulance; const i = a.route.indexOf(a.edge);
                return a.route[Math.min(a.route.length - 2, Math.max(i, 0) + 2)]; })""")
            print("road", road)
            print(
                await js(f"""(() => {{ const p = [...document.querySelectorAll('polyline.hit')]
                .find(x => x.querySelector('title').textContent === 'Road {road}: click to select');
                p.dispatchEvent(new MouseEvent('click', {{bubbles: true}})); return 'ok'; }})()""")
            )
            await asyncio.sleep(0.5)
            await shot("paused_select")
            print(await click_text("Close road"))
            await asyncio.sleep(1)
            await cmd(
                "Input.dispatchKeyEvent",
                type="keyDown",
                code="Space",
                key=" ",
                windowsVirtualKeyCode=32,
            )
            await cmd(
                "Input.dispatchKeyEvent",
                type="keyUp",
                code="Space",
                key=" ",
                windowsVirtualKeyCode=32,
            )
            await asyncio.sleep(5)
            await shot("rerouted")
            print(await click_text("30×"))
            for _ in range(60):
                st = await js(
                    "fetch('/api/state').then(r => r.json())"
                    ".then(s => s.ambulance && s.ambulance.status)"
                )
                if st == "ARRIVED":
                    break
                await asyncio.sleep(1)
            await asyncio.sleep(1)
            await shot("arrived")
            print(await click_text("Stop"))
    finally:
        proc.terminate()


asyncio.run(main())
