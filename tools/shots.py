"""Take the four deterministic SOLUNA screenshots with Camoufox.

Usage: ~/workspace/camoufox-venv/bin/python tools/shots.py [port]
Reads shots.json, renders each ?shot= scene at 1280x720, saves JPEGs into
screenshots/, and prints any console errors it saw.
"""
import json
import os
import sys

from camoufox.sync_api import Camoufox

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = sys.argv[1] if len(sys.argv) > 1 else "18099"
shots = json.load(open(os.path.join(ROOT, "shots.json")))

with Camoufox(headless="virtual", os="linux", humanize=False) as browser:
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: errors.append(str(err)))
    for shot in shots:
        url = f"http://localhost:{PORT}/{shot['query']}"
        page.goto(url, wait_until="load")
        page.wait_for_timeout(700)
        out = os.path.join(ROOT, "screenshots", shot["name"])
        page.screenshot(path=out, type="jpeg", quality=82)
        print(shot["name"], os.path.getsize(out), "bytes")
    # plain title screen too, as a console-error smoke check
    page.goto(f"http://localhost:{PORT}/", wait_until="load")
    page.wait_for_timeout(500)
    print("title text present:", "SOLUNA" in page.content())
    print("console errors:", errors if errors else "none")
