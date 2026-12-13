"""Interactive smoke test: title -> map -> combat -> play card -> end turn.

Usage: ~/workspace/camoufox-venv/bin/python tools/smoke.py [port]
"""
import sys

from camoufox.sync_api import Camoufox

PORT = sys.argv[1] if len(sys.argv) > 1 else "18099"

with Camoufox(headless="virtual", os="linux", humanize=False) as browser:
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(f"http://localhost:{PORT}/?seed=smoke-1", wait_until="load")
    page.wait_for_timeout(500)
    page.click("[data-action='start']")
    page.wait_for_timeout(400)
    assert "SALT FLATS" in page.content(), "map did not open"
    page.eval_on_selector(".mapnode.reachable", "el => el.click()")
    page.wait_for_timeout(500)
    assert "END TURN" in page.content(), "combat did not open"
    page.keyboard.press("1")
    page.wait_for_timeout(400)
    page.keyboard.press("e")
    page.wait_for_timeout(500)
    body = page.content()
    assert "NIGHT" in body, "dial did not flip to night"
    page.keyboard.press("d")
    page.wait_for_timeout(300)
    assert "Your deck" in page.content(), "deck overlay did not open"
    page.keyboard.press("Escape")
    print("smoke: title->map->combat->card->endturn(flip NIGHT)->deck OK")
    print("console errors:", errors if errors else "none")
