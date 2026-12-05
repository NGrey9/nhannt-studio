"""
NarrativeAtlas — Automated Visual QA & Publication Screenshot Suite (Playwright)
Verifies desktop (1440x900), mobile (390x844), and standalone embed.html rendering,
checks for zero console/page errors, zero horizontal overflow, and captures 4 crisp
documentation screenshots into docs/screenshots/.
"""

import http.server
import os
import socketserver
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
SHOTS_DIR = ROOT / "docs" / "screenshots"
QA_DIR = ROOT / "scratch" / "qa"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def log_message(self, format, *args):
        pass


def start_server():
    server = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def run_qa():
    SHOTS_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    server, port = start_server()
    base = f"http://127.0.0.1:{port}"
    errors = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()

            # --- Desktop 1440x1080 (full above-the-fold editorial view) ---
            ctx = browser.new_context(viewport={"width": 1440, "height": 1080}, device_scale_factor=2)
            page = ctx.new_page()
            page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
            page.on("console", lambda msg: errors.append(f"CONSOLE[{msg.type}]: {msg.text}") if msg.type == "error" else None)

            page.goto(f"{base}/index.html", wait_until="networkidle")
            page.wait_for_selector("#survivalCohortChart svg", timeout=10000)
            time.sleep(0.7)

            # Check overflow desktop
            overflow_d = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            print(f"Desktop overflow px: {overflow_d}")
            assert overflow_d <= 2, f"Desktop horizontal overflow detected: {overflow_d}px"

            # Shot 1: Launchpad Survival Study
            page.screenshot(path=str(SHOTS_DIR / "01-survival-study.png"), full_page=False)
            print("Saved 01-survival-study.png")

            # Interactive test: toggle $100K then back to $25K
            page.click('#thresholdToggle [data-threshold="100000"]')
            time.sleep(0.25)
            h100 = page.inner_text("#survivalHeadline")
            assert "$100K+" in h100, f"Threshold headline did not update: {h100}"
            page.click('#thresholdToggle [data-threshold="25000"]')
            time.sleep(0.25)

            # Switch to Tab 02: Narrative Rotation & Weekly Note
            page.click("#tabBtnNarrative")
            page.wait_for_selector("#narrativeBarChart svg", timeout=8000)
            time.sleep(0.6)
            page.screenshot(path=str(SHOTS_DIR / "02-narrative-rotation.png"), full_page=False)
            print("Saved 02-narrative-rotation.png")

            # Scroll to Auto-Written Weekly Research Note
            page.locator("#editorialMemoCard").scroll_into_view_if_needed()
            time.sleep(0.4)
            page.screenshot(path=str(SHOTS_DIR / "03-weekly-editorial-note.png"), full_page=False)
            print("Saved 03-weekly-editorial-note.png")

            # Switch to Tab 03: Live Chart Embed Studio
            page.evaluate("window.scrollTo(0, 0)")
            page.click("#tabBtnStudio")
            time.sleep(1.2)
            # Verify iframe actually rendered an SVG with Data by CoinGecko API
            iframe_el = page.frame_locator("#studioPreviewIframe")
            iframe_el.locator("#embedSvgWrap svg").wait_for(timeout=10000)
            embed_text = iframe_el.locator("body").inner_text()
            assert "Data by CoinGecko API" in embed_text, "Missing CoinGecko attribution inside studio iframe!"
            page.screenshot(path=str(SHOTS_DIR / "04-live-embed-studio.png"), full_page=False)
            print("Saved 04-live-embed-studio.png")

            # Test switching studio chart to pool-ohlcv & dark theme
            page.select_option("#studioChartType", "pool-ohlcv")
            page.click('#studioThemeSwatches [data-theme="dark"]')
            time.sleep(1.0)
            iframe_el.locator("#embedSvgWrap svg").wait_for(timeout=10000)
            page.screenshot(path=str(QA_DIR / "qa-studio-ohlcv-dark.png"), full_page=False)
            print("Saved qa-studio-ohlcv-dark.png")

            ctx.close()

            # --- Standalone embed.html QA ---
            ectx = browser.new_context(viewport={"width": 720, "height": 460}, device_scale_factor=2)
            epage = ectx.new_page()
            epage.on("pageerror", lambda err: errors.append(f"EMBED PAGEERROR: {err}"))
            epage.on("console", lambda msg: errors.append(f"EMBED CONSOLE[{msg.type}]: {msg.text}") if msg.type == "error" else None)

            epage.goto(f"{base}/embed.html?chart=survival-curve&theme=sepia&threshold=25000&live=0", wait_until="networkidle")
            epage.wait_for_selector("#embedSvgWrap svg", timeout=10000)
            time.sleep(0.5)
            body_txt = epage.inner_text("body")
            assert "Data by CoinGecko API" in body_txt
            epage.screenshot(path=str(QA_DIR / "qa-embed-standalone.png"))
            print("Saved qa-embed-standalone.png")
            ectx.close()

            # --- Mobile 390x844 QA ---
            mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
            mpage = mctx.new_page()
            mpage.on("pageerror", lambda err: errors.append(f"MOBILE PAGEERROR: {err}"))
            mpage.on("console", lambda msg: errors.append(f"MOBILE CONSOLE[{msg.type}]: {msg.text}") if msg.type == "error" else None)

            mpage.goto(f"{base}/index.html", wait_until="networkidle")
            mpage.wait_for_selector("#survivalCohortChart svg", timeout=10000)
            time.sleep(0.6)
            overflow_m = mpage.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            print(f"Mobile overflow px: {overflow_m}")
            assert overflow_m <= 2, f"Mobile horizontal overflow detected: {overflow_m}px"
            mpage.screenshot(path=str(QA_DIR / "qa-mobile-390.png"), full_page=False)
            print("Saved qa-mobile-390.png")
            mctx.close()

            browser.close()
    finally:
        server.shutdown()

    if errors:
        print("ERRORS DETECTED:")
        for e in errors:
            print(" ", e)
        raise SystemExit(1)

    print("QA PASSED: 0 console errors, 0 page errors, 0 overflow, all screenshots captured!")


if __name__ == "__main__":
    run_qa()
