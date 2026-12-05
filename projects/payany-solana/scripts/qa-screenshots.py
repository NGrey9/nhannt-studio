import os
import sys
import time
import threading
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
SHOTS_DIR = ROOT / "docs" / "screenshots"
SHOTS_DIR.mkdir(parents=True, exist_ok=True)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(WEB_DIR))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def verify_no_overflow(page, label):
    metrics = page.evaluate("""() => {
        const vw = window.innerWidth;
        let maxRight = vw;
        let culprit = null;
        for (const el of document.querySelectorAll('body *')) {
            const style = getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.right > maxRight + 2) {
                maxRight = rect.right;
                culprit = `${el.tagName}.${el.className}#${el.id} right=${Math.round(rect.right)}px`;
            }
        }
        return {
            vw,
            scrollW: document.documentElement.scrollWidth,
            maxRight: Math.round(maxRight),
            culprit,
            bodyH: document.body.scrollHeight
        };
    }""")
    print(f"  [{label}] vw={metrics['vw']}px scrollW={metrics['scrollW']}px maxRight={metrics['maxRight']}px height={metrics['bodyH']}px")
    if metrics["maxRight"] > metrics["vw"] + 2:
        raise RuntimeError(f"Element horizontal overflow detected on {label}: {metrics}")


def main():
    server, port = start_server()
    base_url = f"http://127.0.0.1:{port}/index.html"
    console_errors = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # 1. Desktop 1440x900 QA
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
            page = ctx.new_page()
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda err: console_errors.append(str(err)))

            page.goto(base_url, wait_until="networkidle")
            page.wait_for_selector("#qrSvgWrap svg")
            time.sleep(0.7)
            verify_no_overflow(page, "Desktop Checkout")

            # Screenshot 1: Primary Merchant + Customer Checkout with sticky header + presets + both cards + full QR
            page.evaluate("window.scrollTo(0, 145)")
            time.sleep(0.25)
            page.screenshot(path=str(SHOTS_DIR / "01-merchant-customer-checkout.png"), full_page=False)

            # Verify live rendered QR code inside DOM is optically scannable by OpenCV!
            qr_png_bytes = page.locator("#qrSvgWrap").screenshot()
            arr = np.frombuffer(qr_png_bytes, dtype=np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            decoded, _, _ = cv2.QRCodeDetector().detectAndDecode(img)
            uri_text = page.locator("#solanaPayUriPreview").inner_text().strip()
            print(f"  [QR Optical Scan] decoded_len={len(decoded)} exact_match={decoded == uri_text}")
            if decoded != uri_text:
                raise RuntimeError(f"Live DOM QR scan mismatch!\nExpected: {uri_text}\nGot: {decoded}")

            # Screenshot 3: Switch to Manila Design Sprint (PHP), open Blink Preview + Instant Receipt
            page.evaluate("window.scrollTo(0, 0)")
            page.click('[data-preset="manila-design"]')
            time.sleep(0.25)
            page.click("#toggleBlinkBtn")
            time.sleep(0.25)
            page.evaluate("document.getElementById('toast').classList.add('hidden')")
            page.click("#simulateReceiptBtn")
            time.sleep(0.45)
            page.screenshot(path=str(SHOTS_DIR / "03-receipt-and-blink.png"), full_page=False)
            page.click("#closeReceiptBtn")
            time.sleep(0.2)

            # Screenshot 2: Plain-English Coin Safety Check (Mode 2) — sticky header + search + verdict + all 4 cards
            page.click("#modeSafetyBtn")
            time.sleep(0.5)
            verify_no_overflow(page, "Desktop Coin Check")
            page.evaluate("window.scrollTo(0, 148)")
            time.sleep(0.2)
            page.screenshot(path=str(SHOTS_DIR / "02-plain-english-coin-check.png"), full_page=False)

            # Also check a RED or YELLOW coin pill in Mode 2 to verify switching works cleanly
            pills = page.locator("#sampleCoinsRow .sample-coin-pill")
            if pills.count() > 1:
                pills.last.click()
                time.sleep(0.35)
                verdict_txt = page.locator("#verdictLight").inner_text()
                print(f"  [Last Sample Coin Verdict] {verdict_txt}")

            ctx.close()

            # 2. Mobile 390x844 QA
            mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
            mpage = mctx.new_page()
            mpage.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            mpage.on("pageerror", lambda err: console_errors.append(str(err)))

            mpage.goto(base_url, wait_until="networkidle")
            mpage.wait_for_selector("#qrSvgWrap svg")
            time.sleep(0.6)
            verify_no_overflow(mpage, "Mobile Checkout")
            # Scroll cleanly to top of Customer Checkout card so local bill + tokens + quote + QR fit cleanly
            mpage.evaluate("""() => {
                const el = document.querySelector('[aria-label="Customer Checkout"]');
                const top = el.getBoundingClientRect().top + window.scrollY - 12;
                window.scrollTo(0, top);
            }""")
            time.sleep(0.3)
            mpage.screenshot(path=str(SHOTS_DIR / "04-mobile-checkout.png"), full_page=False)
            mctx.close()

            browser.close()
    finally:
        server.shutdown()

    if console_errors:
        print("CONSOLE ERRORS:", console_errors)
        sys.exit(1)
    print("ALL PLAYWRIGHT QA CHECKS PASSED (0 console errors, 0 overflow, QR optically verified)!")


if __name__ == "__main__":
    main()
