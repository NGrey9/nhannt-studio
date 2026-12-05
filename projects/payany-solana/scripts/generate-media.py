import asyncio
import base64
import functools
import json
import os
import shutil
import subprocess
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import edge_tts
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
DOCS_DIR = ROOT / "docs"
SHOTS_DIR = DOCS_DIR / "screenshots"
TMP_MEDIA = ROOT / "tmp" / "media"
TMP_MEDIA.mkdir(parents=True, exist_ok=True)
DOCS_DIR.mkdir(parents=True, exist_ok=True)

VOICE = "en-US-AvaMultilingualNeural"
PDF_OUT = DOCS_DIR / "payany_pitch_deck.pdf"
VIDEO_OUT = DOCS_DIR / "payany_demo_90s.mp4"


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


def img_data_uri(path: Path) -> str:
    raw = path.read_bytes()
    ext = path.suffix.lower().lstrip(".")
    mime = "image/svg+xml" if ext == "svg" else f"image/{ext}"
    return f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}"


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ], text=True).strip()
    return float(out)


def build_pitch_deck_pdf():
    print("Building 6-slide Pitch Deck PDF...")
    s1 = img_data_uri(SHOTS_DIR / "01-merchant-customer-checkout.png")
    s2 = img_data_uri(SHOTS_DIR / "02-plain-english-coin-check.png")
    s3 = img_data_uri(SHOTS_DIR / "03-receipt-and-blink.png")
    s4 = img_data_uri(SHOTS_DIR / "04-mobile-checkout.png")
    icon_uri = img_data_uri(WEB_DIR / "icon.svg")

    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
<style>
  @page {{ size: 1280px 720px; margin: 0; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background: #FAF9F6;
    color: #0F172A;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .slide {{
    width: 1280px;
    height: 720px;
    padding: 46px 56px 38px;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    background: radial-gradient(ellipse 80% 420px at 82% -60px, rgba(5, 150, 105, 0.11), transparent 65%), #FAF9F6;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }}
  .slide:last-child {{ page-break-after: auto; }}
  .topbar {{
    display: flex;
    justify-content: space-between;
    align-items: center;
  }}
  .brand {{
    display: flex;
    align-items: center;
    gap: 12px;
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.02em;
  }}
  .brand img {{ width: 34px; height: 34px; border-radius: 10px; }}
  .cg-pill {{
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    border-radius: 999px;
    background: #ECFDF5;
    border: 1.5px solid #A7F3D0;
    color: #065F46;
    font-weight: 700;
    font-size: 13px;
  }}
  .dot {{ width: 8px; height: 8px; border-radius: 50%; background: #059669; display: inline-block; }}
  .eyebrow {{
    display: inline-block;
    font-size: 13px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #059669;
    margin-bottom: 10px;
  }}
  h1 {{ font-size: 52px; font-weight: 800; letter-spacing: -0.035em; line-height: 1.08; }}
  h2 {{ font-size: 38px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.14; }}
  .lead {{ font-size: 19px; color: #475569; line-height: 1.5; margin-top: 14px; }}
  .grid2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: center; }}
  .grid3 {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }}
  .card {{
    background: #FFFFFF;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 22px;
    padding: 24px 26px;
    box-shadow: 0 12px 28px -12px rgba(15, 23, 42, 0.09);
  }}
  .shot-frame {{
    background: #FFFFFF;
    border: 1.5px solid rgba(15, 23, 42, 0.1);
    border-radius: 20px;
    padding: 8px;
    box-shadow: 0 18px 40px -14px rgba(15, 23, 42, 0.16);
  }}
  .shot-frame img {{
    width: 100%;
    height: auto;
    display: block;
    border-radius: 13px;
  }}
  .stat-row {{ display: flex; gap: 14px; margin-top: 24px; flex-wrap: wrap; }}
  .stat-pill {{
    background: #FFFFFF;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 16px;
    padding: 13px 18px;
    box-shadow: 0 6px 16px -8px rgba(15, 23, 42, 0.08);
  }}
  .stat-num {{ font-size: 24px; font-weight: 800; color: #059669; }}
  .stat-lbl {{ font-size: 12.5px; font-weight: 700; color: #475569; margin-top: 2px; }}
  .footer {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-weight: 700;
    color: #64748B;
    border-top: 1px solid rgba(15, 23, 42, 0.08);
    padding-top: 14px;
  }}
  .badge-g {{ background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0; padding: 5px 12px; border-radius: 999px; font-weight: 800; font-size: 13px; display: inline-block; }}
  .badge-y {{ background: #FFFBEB; color: #92400E; border: 1px solid #FDE68A; padding: 5px 12px; border-radius: 999px; font-weight: 800; font-size: 13px; display: inline-block; }}
  .badge-r {{ background: #FEF2F2; color: #991B1B; border: 1px solid #FECACA; padding: 5px 12px; border-radius: 999px; font-weight: 800; font-size: 13px; display: inline-block; }}
  ul.clean {{ list-style: none; display: flex; flex-direction: column; gap: 11px; margin-top: 14px; }}
  ul.clean li {{ font-size: 16px; color: #334155; font-weight: 600; display: flex; gap: 10px; align-items: flex-start; }}
  ul.clean li span.chk {{ color: #059669; font-weight: 800; }}
  .code-pill {{
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    background: #0F172A;
    color: #A7F3D0;
    padding: 12px 16px;
    border-radius: 14px;
    font-size: 13px;
    margin-top: 12px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }}
</style>
</head>
<body>

<!-- SLIDE 1: COVER -->
<section class="slide">
  <div class="topbar">
    <div class="brand"><img src="{icon_uri}" alt="PayAny" /> PayAny</div>
    <div class="cg-pill"><span class="dot"></span> Data by CoinGecko API · coingecko.com/en/api</div>
  </div>

  <div class="grid2" style="grid-template-columns: 1.05fr 0.95fr; gap: 36px;">
    <div>
      <div class="eyebrow">Long Tail: Consumer Apps with CoinGecko Data</div>
      <h1>Pay With Any<br />Solana Token.<br /><span style="color:#059669;">In 10 Local Currencies.</span></h1>
      <p class="lead">
        Apple-Pay-simple local-currency Solana Pay checkout + a plain-English pre-swap safety check. The hard on-chain &amp; FX math lives in our code — consumers get one clear answer.
      </p>
      <div class="stat-row">
        <div class="stat-pill"><div class="stat-num">10 FX</div><div class="stat-lbl">EUR · GBP · PHP · VND · MYR · NGN +4</div></div>
        <div class="stat-pill"><div class="stat-num">Any SPL</div><div class="stat-lbl">10 Canonical + Any Custom Mint</div></div>
        <div class="stat-pill"><div class="stat-num">100% Keyless</div><div class="stat-lbl">Zero Hardcoded Keys · Open Source</div></div>
      </div>
    </div>
    <div class="shot-frame">
      <img src="{s1}" alt="PayAny Checkout" />
    </div>
  </div>

  <div class="footer">
    <span>PayAny · Consumer Payments &amp; Plain-English Safety for Everyday Solana Users</span>
    <span>Slide 1 / 6 · Data by CoinGecko API</span>
  </div>
</section>

<!-- SLIDE 2: THE CONSUMER PROBLEM -->
<section class="slide">
  <div class="topbar">
    <div class="brand"><img src="{icon_uri}" alt="PayAny" /> PayAny</div>
    <div class="cg-pill"><span class="dot"></span> Data by CoinGecko API</div>
  </div>

  <div>
    <div class="eyebrow">Why Everyday Solana Commerce Stalls Today</div>
    <h2>Normal people don't think in SOL decimals or liquidity pools.</h2>
    <p class="lead">Crypto checkout apps still look like 10-tab dark trading terminals. PayAny removes three everyday frictions at once:</p>
  </div>

  <div class="grid3">
    <div class="card">
      <div class="badge-y" style="margin-bottom:14px;">Friction 1 · Local Pricing</div>
      <h3 style="font-size:22px;font-weight:800;margin-bottom:10px;">Shops bill in local money</h3>
      <p style="font-size:15.5px;color:#475569;line-height:1.55;">
        A coffee shop in Saigon charges <strong>185,000 ₫</strong>. A Manila studio invoices <strong>₱8,500</strong>. A London bakery charges <strong>£18.50</strong>. Asking them to quote in SOL or JUP kills checkout speed.
      </p>
    </div>
    <div class="card">
      <div class="badge-g" style="margin-bottom:14px;">Friction 2 · Token Mismatch</div>
      <h3 style="font-size:22px;font-weight:800;margin-bottom:10px;">Buyers hold different tokens</h3>
      <p style="font-size:15.5px;color:#475569;line-height:1.55;">
        Customers hold <strong>JUP, BONK, SOL, RAY, USDY, or niche SPL coins</strong>. Manual conversions fail when thin DEX pools eat 1–2% in slippage, leaving merchants short-paid.
      </p>
    </div>
    <div class="card">
      <div class="badge-r" style="margin-bottom:14px;">Friction 3 · Jargon &amp; Rugs</div>
      <h3 style="font-size:22px;font-weight:800;margin-bottom:10px;">Safety tools speak DeFi</h3>
      <p style="font-size:15.5px;color:#475569;line-height:1.55;">
        Beginners don't know what <em>mint authority</em>, <em>reserve depth</em>, or <em>sell-ratio</em> mean. They need one honest traffic light — <strong>GREEN, YELLOW, or RED</strong> — before swapping real money.
      </p>
    </div>
  </div>

  <div class="footer">
    <span>Built around the exact Consumer Track brief: simple interface, deep live data underneath</span>
    <span>Slide 2 / 6 · Data by CoinGecko API</span>
  </div>
</section>

<!-- SLIDE 3: PRODUCT SHOWCASE -->
<section class="slide">
  <div class="topbar">
    <div class="brand"><img src="{icon_uri}" alt="PayAny" /> PayAny</div>
    <div class="cg-pill"><span class="dot"></span> Data by CoinGecko API</div>
  </div>

  <div>
    <div class="eyebrow">Two Clean Daylight Modes · Zero Clutter</div>
    <h2>Apple-Pay simple on desktop &amp; mobile — instant receipts &amp; Blinks included.</h2>
  </div>

  <div style="display:grid; grid-template-columns: 1.25fr 0.75fr; gap: 26px; align-items: center;">
    <div class="shot-frame">
      <img src="{s3}" alt="PayAny Receipt and Solana Blink" />
    </div>
    <div style="display:flex; gap:18px; align-items:center;">
      <div class="shot-frame" style="width: 215px; flex-shrink:0;">
        <img src="{s4}" alt="PayAny Mobile Checkout" />
      </div>
      <div>
        <h3 style="font-size:21px;font-weight:800;margin-bottom:10px;">Built for real counters</h3>
        <ul class="clean">
          <li><span class="chk">✓</span><span><strong>1-Tap Presets:</strong> Saigon, Manila, London, Lagos, KL &amp; Berlin.</span></li>
          <li><span class="chk">✓</span><span><strong>Scannable ISO QR:</strong> Zero-dep pure SVG decoded bit-for-bit by OpenCV.</span></li>
          <li><span class="chk">✓</span><span><strong>Shareable #pay= Links:</strong> Send exact checkout via WhatsApp or Telegram.</span></li>
          <li><span class="chk">✓</span><span><strong>PNG / Print Receipts:</strong> Instant confirmation with Solana reference ID.</span></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="footer">
    <span>Mobile-first installable PWA · 0 horizontal overflow · 0 console errors</span>
    <span>Slide 3 / 6 · Data by CoinGecko API</span>
  </div>
</section>

<!-- SLIDE 4: HOW COINGECKO & SOLANA POWER IT -->
<section class="slide">
  <div class="topbar">
    <div class="brand"><img src="{icon_uri}" alt="PayAny" /> PayAny</div>
    <div class="cg-pill"><span class="dot"></span> Data by CoinGecko API</div>
  </div>

  <div>
    <div class="eyebrow">Technical Craft Under the Hood</div>
    <h2>Real-time CoinGecko FX + GeckoTerminal Solana Pools + Solana Pay &amp; Blinks.</h2>
  </div>

  <div class="grid2" style="align-items: stretch;">
    <div class="card">
      <div class="badge-g" style="margin-bottom:12px;">CoinGecko + GeckoTerminal APIs (100% Keyless)</div>
      <ul class="clean">
        <li><span class="chk">1.</span><span><strong>CoinGecko API v3 <code>/simple/price</code>:</strong> 10 canonical Solana tokens × 10 global currencies (EUR, GBP, CAD, AUD, MYR, NGN, PHP, VND, JPY, USD) + 24h local change in 1 call.</span></li>
        <li><span class="chk">2.</span><span><strong>GeckoTerminal Solana v2 <code>/tokens/multi</code>:</strong> Live DEX reserve depth &amp; 24h volume power our protective slippage cushion (0% SOL/USDC → tiered buffer on thinner pools).</span></li>
        <li><span class="chk">3.</span><span><strong>Custom SPL Mint Pricing:</strong> Paste ANY Solana mint → <code>/tokens/{{mint}}</code> USD price × live CoinGecko FX rate gives instant local checkout.</span></li>
        <li><span class="chk">4.</span><span><strong>Optional Session BYOK:</strong> Works keyless out of the box; optional in-memory CoinGecko Demo/Pro key supported.</span></li>
      </ul>
    </div>

    <div class="card">
      <div class="badge-y" style="margin-bottom:12px;">Native Solana Standards</div>
      <ul class="clean">
        <li><span class="chk">1.</span><span><strong>Spec-Compliant Solana Pay URIs:</strong> Omits <code>spl-token</code> for native SOL, includes exact SPL mint &amp; 32-byte Base58 <code>reference</code> key for merchant reconciliation.</span></li>
        <li><span class="chk">2.</span><span><strong>Pure ISO/IEC 18004 QR SVG Engine:</strong> Zero-dependency GF(256) Reed-Solomon encoder (Versions 1–14, 8-mask penalty scoring) — scannable by Phantom &amp; Solflare.</span></li>
        <li><span class="chk">3.</span><span><strong>Solana Actions / Blinks Ready:</strong> Ships valid <code>actions.json</code> + dynamic Blink Action preview card &amp; JSON spec.</span></li>
        <li><span class="chk">4.</span><span><strong>Wallet Ready:</strong> Native Phantom &amp; Solflare browser provider detection + instant receipt simulator.</span></li>
      </ul>
      <div class="code-pill">solana:H6AR...QJEG?amount=37.42&amp;spl-token=JUPy...DvCN&amp;reference=...</div>
    </div>
  </div>

  <div class="footer">
    <span>Shared zero-dependency ESM core/ runs identically in Node >=20 tests &amp; browser UI</span>
    <span>Slide 4 / 6 · Data by CoinGecko API</span>
  </div>
</section>

<!-- SLIDE 5: PLAIN-ENGLISH COIN SAFETY CHECK -->
<section class="slide">
  <div class="topbar">
    <div class="brand"><img src="{icon_uri}" alt="PayAny" /> PayAny</div>
    <div class="cg-pill"><span class="dot"></span> Data by CoinGecko API</div>
  </div>

  <div>
    <div class="eyebrow">Mode 2 · Everyday Consumer Guardrail</div>
    <h2>"Is This Coin Safe?" — Complex on-chain forensics in 4 plain questions.</h2>
  </div>

  <div class="grid2" style="grid-template-columns: 1.15fr 0.85fr; gap: 28px;">
    <div class="shot-frame">
      <img src="{s2}" alt="Plain-English Coin Safety Check" />
    </div>
    <div class="card">
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
        <span class="badge-g">GREEN · Looks Good</span>
        <span class="badge-y">YELLOW · Heads Up</span>
        <span class="badge-r">RED · Think Twice</span>
      </div>
      <p style="font-size:15.5px;color:#475569;margin-bottom:14px;">
        Queries GeckoTerminal <code>/tokens/{{mint}}</code> &amp; <code>/info</code> live, then answers four human questions with zero jargon:
      </p>
      <ul class="clean">
        <li><span class="chk">1.</span><span><strong>Can you cash out easily?</strong> (Pool liquidity depth)</span></li>
        <li><span class="chk">2.</span><span><strong>How old is this coin?</strong> (Pool launch history)</span></li>
        <li><span class="chk">3.</span><span><strong>Can the creator print or freeze it?</strong> (Mint/freeze keys &amp; honeypot check — issuer-aware for USDC/USDY!)</span></li>
        <li><span class="chk">4.</span><span><strong>Are people buying or selling today?</strong> (24h flow + volatility)</span></li>
      </ul>
    </div>
  </div>

  <div class="footer">
    <span>1-tap handoff lets a verified consumer jump straight into PayAny Checkout with that coin</span>
    <span>Slide 5 / 6 · Data by CoinGecko API</span>
  </div>
</section>

<!-- SLIDE 6: VERIFIED & LIVE -->
<section class="slide">
  <div class="topbar">
    <div class="brand"><img src="{icon_uri}" alt="PayAny" /> PayAny</div>
    <div class="cg-pill"><span class="dot"></span> Data by CoinGecko API · coingecko.com/en/api</div>
  </div>

  <div style="text-align:center; max-width:900px; margin: 12px auto 0;">
    <div class="eyebrow">Verified, Tested &amp; Live Today</div>
    <h1>Ready for real merchants and everyday Solana consumers.</h1>
    <p class="lead" style="margin-bottom:28px;">
      Zero build friction. Zero hardcoded secrets. 100% open-source consumer architecture powered by CoinGecko &amp; Solana.
    </p>
  </div>

  <div class="grid3">
    <div class="card" style="text-align:center;">
      <div class="stat-num" style="font-size:36px;">8 / 8</div>
      <div style="font-weight:800;font-size:17px;margin:6px 0;">Automated Tests Passing</div>
      <p style="font-size:14px;color:#475569;">10-currency FX math, slippage cushions, Solana Pay URI parser, QR Reed-Solomon &amp; live API suite.</p>
    </div>
    <div class="card" style="text-align:center;">
      <div class="stat-num" style="font-size:36px;">100%</div>
      <div style="font-weight:800;font-size:17px;margin:6px 0;">Optically Verified QR</div>
      <p style="font-size:14px;color:#475569;">Pure ISO/IEC 18004 SVG QR codes scanned bit-for-bit directly from the live DOM using OpenCV.</p>
    </div>
    <div class="card" style="text-align:center;">
      <div class="stat-num" style="font-size:36px;">&lt; 50ms</div>
      <div style="font-weight:800;font-size:17px;margin:6px 0;">Instant-Paint Live PWA</div>
      <p style="font-size:14px;color:#475569;">Boots instantly from verified CoinGecko snapshot and upgrades live via public API endpoints.</p>
    </div>
  </div>

  <div class="card" style="display:flex; justify-content:space-between; align-items:center; padding:18px 26px; background:#0F172A; color:#FFFFFF;">
    <div>
      <div style="font-size:12px;font-weight:800;color:#A7F3D0;text-transform:uppercase;letter-spacing:0.05em;">Live Demo &amp; Open-Source Repository</div>
      <div style="font-size:18px;font-weight:800;margin-top:4px;">https://ngrey9.github.io/nhannt-studio/demos/payany-solana/</div>
    </div>
    <div style="text-align:right; font-size:13px; color:#CBD5E1; font-weight:700;">
      github.com/ngrey9/nhannt-studio<br/>
      <span style="color:#6EE7B7;">Data by CoinGecko API</span>
    </div>
  </div>

  <div class="footer">
    <span>PayAny — Built for Long Tail: Consumer Apps with CoinGecko Data</span>
    <span>Slide 6 / 6 · Data by CoinGecko API</span>
  </div>
</section>

</body>
</html>
"""
    html_path = TMP_MEDIA / "pitch_deck.html"
    html_path.write_text(html, encoding="utf-8")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.goto(html_path.as_uri(), wait_until="networkidle")
        time.sleep(0.6)
        page.pdf(
            path=str(PDF_OUT),
            width="1280px",
            height="720px",
            print_background=True,
            margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
        )
        browser.close()
    print(f"Created Pitch Deck PDF: {PDF_OUT} ({PDF_OUT.stat().st_size:,} bytes)")


SCENES = [
    {
        "id": "s1_intro",
        "text": (
            "Meet PayAny — an Apple-Pay-simple Solana checkout built for everyday people. "
            "Instead of a ten-tab trading terminal, shops simply charge in ten real local currencies — "
            "from Vietnamese Dong and Philippine Pesos to British Pounds, Nigerian Naira, Euros, and Ringgit — "
            "powered live by the CoinGecko API."
        ),
    },
    {
        "id": "s2_checkout",
        "text": (
            "Here's how effortless checkout feels. Tap Manila Design Sprint for eight thousand five hundred Pesos. "
            "The customer picks any Solana token they already hold — USDC, SOL, Jupiter, Bonk, or even tokenized gold. "
            "PayAny pulls live CoinGecko exchange rates and GeckoTerminal pool liquidity to compute the exact amount, "
            "adds a small protective cushion on thinner pools so the merchant always receives full value, "
            "and renders a real, scannable Solana Pay QR code right in the browser."
        ),
    },
    {
        "id": "s3_links_blinks",
        "text": (
            "Merchants can also copy a one-tap checkout link to send over WhatsApp or Telegram, "
            "or preview an interactive Solana Blink backed by a real actions dot json spec. "
            "Let's switch to a London Sourdough Bakery bill of eighteen pounds fifty — "
            "every quote, Solana Pay URI, and QR matrix updates instantaneously."
        ),
    },
    {
        "id": "s4_receipt",
        "text": (
            "When the customer scans with Phantom or Solflare — or taps Simulate Instant Receipt — "
            "PayAny delivers a crisp confirmation card with a unique Solana Pay reference ID, live CoinGecko rate, "
            "and one-click PNG receipt download or print."
        ),
    },
    {
        "id": "s5_safety",
        "text": (
            "And before a beginner swaps into an unfamiliar coin, PayAny includes a plain-English coin safety check. "
            "No DeFi jargon — just one giant traffic light: Green for Looks Good on USDC, "
            "Yellow for Heads Up when markets swing fast on Jupiter or PAX Gold, "
            "and Red for Think Twice on brand-new low-liquidity launches — answering four human questions in seconds. "
            "One click brings any checked coin straight back into checkout."
        ),
    },
    {
        "id": "s6_outro",
        "text": (
            "PayAny is one hundred percent keyless, open source, mobile-ready, and live today — "
            "making everyday Solana payments feel as easy as tapping your phone. "
            "Data by CoinGecko API."
        ),
    },
]


async def synthesize_all_audio():
    audio_info = []
    for sc in SCENES:
        out_mp3 = TMP_MEDIA / f"{sc['id']}.mp3"
        comm = edge_tts.Communicate(sc["text"], voice=VOICE, rate="+3%")
        await comm.save(str(out_mp3))
        dur = ffprobe_duration(out_mp3)
        print(f"  [TTS] {sc['id']}: {dur:.2f}s")
        audio_info.append((sc["id"], out_mp3, dur))
    return audio_info


def record_scene_videos(audio_info):
    server, port = start_server()
    base_url = f"http://127.0.0.1:{port}/index.html"
    icon_uri = img_data_uri(WEB_DIR / "icon.svg")
    recorded = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            def run_scene(scene_id, target_dur, actions_fn):
                vid_dir = TMP_MEDIA / f"rec_{scene_id}"
                if vid_dir.exists():
                    shutil.rmtree(vid_dir)
                vid_dir.mkdir(parents=True, exist_ok=True)
                ctx = browser.new_context(
                    viewport={"width": 1920, "height": 1080},
                    record_video_dir=str(vid_dir),
                    record_video_size={"width": 1920, "height": 1080},
                )
                page = ctx.new_page()
                t0 = time.monotonic()
                actions_fn(page, target_dur)
                elapsed = time.monotonic() - t0
                pad = max(0.6, (target_dur + 0.5) - elapsed)
                time.sleep(pad)
                video_path = Path(page.video.path())
                ctx.close()
                recorded.append((scene_id, video_path, target_dur))
                print(f"  [REC] {scene_id}: captured {video_path.name} (target {target_dur:.2f}s)")

            # Scene 1: Intro + Daylight UI + cycling presets
            def act_s1(page, dur):
                page.goto(base_url, wait_until="networkidle")
                page.wait_for_selector("#qrSvgWrap svg")
                time.sleep(3.5)
                page.click('[data-preset="lagos-freelance"]')
                time.sleep(2.8)
                page.click('[data-preset="berlin-vintage"]')
                time.sleep(2.8)
                page.click('[data-preset="saigon-coffee"]')

            # Scene 2: Manila Design Sprint + switching tokens (USDC -> SOL -> JUP -> BONK -> PAXG)
            def act_s2(page, dur):
                page.goto(base_url, wait_until="networkidle")
                page.wait_for_selector("#qrSvgWrap svg")
                time.sleep(1.2)
                page.click('[data-preset="manila-design"]')
                time.sleep(2.4)
                for sym in ["USDC", "SOL", "JUP", "BONK", "PAXG", "JUP"]:
                    page.click(f'[data-token="{sym}"]')
                    time.sleep(2.5)

            # Scene 3: Shareable 1-tap link + Blink drawer + London Bakery
            def act_s3(page, dur):
                page.goto(base_url, wait_until="networkidle")
                page.wait_for_selector("#qrSvgWrap svg")
                time.sleep(1.0)
                page.click("#copyShareLinkBtn")
                time.sleep(2.4)
                page.click("#toggleBlinkBtn")
                time.sleep(3.2)
                page.click('[data-preset="london-bakery"]')
                time.sleep(2.6)
                page.click('[data-token="SOL"]')
                time.sleep(2.4)

            # Scene 4: Simulate Instant Receipt
            def act_s4(page, dur):
                page.goto(base_url, wait_until="networkidle")
                page.wait_for_selector("#qrSvgWrap svg")
                page.click('[data-preset="london-bakery"]')
                page.click('[data-token="USDC"]')
                time.sleep(1.5)
                page.click("#simulateReceiptBtn")
                time.sleep(dur - 2.0 if dur > 3.0 else 2.5)

            # Scene 5: Plain-English Coin Safety Check (GREEN -> YELLOW -> RED -> Handoff)
            def act_s5(page, dur):
                page.goto(base_url, wait_until="networkidle")
                page.wait_for_selector("#qrSvgWrap svg")
                page.click("#modeSafetyBtn")
                time.sleep(3.5)
                pills = page.locator("#sampleCoinsRow .sample-coin-pill")
                count = pills.count()
                if count >= 3:
                    # Click a YELLOW coin
                    pills.nth(2).click()
                    time.sleep(4.0)
                if count >= 4:
                    # Click the last coin (RED brand-new launch)
                    pills.last.click()
                    time.sleep(5.0)
                if count >= 1:
                    pills.first.click()
                    time.sleep(2.2)
                page.click("#useCoinInCheckoutBtn")
                time.sleep(2.2)

            # Scene 6: Clean Outro Card
            outro_html = TMP_MEDIA / "outro.html"
            outro_html.write_text(f"""<!doctype html><html><head><meta charset="utf-8"/>
            <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet"/>
            <style>
              body {{ margin:0; width:1920px; height:1080px; display:flex; align-items:center; justify-content:center;
                background: radial-gradient(ellipse 75% 55% at 50% 25%, rgba(5,150,105,0.14), transparent 70%), #FAF9F6;
                font-family: "Plus Jakarta Sans", sans-serif; color:#0F172A; }}
              .box {{ text-align:center; background:#FFF; padding:72px 96px; border-radius:40px;
                border:2px solid rgba(15,23,42,0.08); box-shadow:0 30px 80px -24px rgba(15,23,42,0.16); max-width:1360px; }}
              img {{ width:96px; height:96px; border-radius:26px; margin-bottom:22px; box-shadow:0 12px 30px rgba(5,150,105,0.28); }}
              h1 {{ margin:0; font-size:74px; font-weight:800; letter-spacing:-0.035em; }}
              p {{ margin:18px 0 36px; font-size:30px; color:#475569; font-weight:600; }}
              .pills {{ display:flex; gap:18px; justify-content:center; flex-wrap:wrap; margin-bottom:38px; }}
              .pill {{ background:#ECFDF5; border:2px solid #A7F3D0; color:#065F46; padding:14px 26px; border-radius:999px; font-size:24px; font-weight:800; }}
              .url {{ background:#0F172A; color:#FFFFFF; padding:18px 34px; border-radius:20px; font-size:26px; font-weight:800; display:inline-block; }}
              .cg {{ margin-top:26px; font-size:22px; font-weight:800; color:#059669; }}
            </style></head><body>
              <div class="box">
                <img src="{icon_uri}" alt="PayAny" />
                <h1>PayAny</h1>
                <p>Charge in 10 Local Currencies · Pay With Any Solana Token · Plain-English Coin Safety</p>
                <div class="pills">
                  <span class="pill">100% Keyless</span>
                  <span class="pill">Real ISO Solana Pay QR</span>
                  <span class="pill">Solana Blinks Ready</span>
                  <span class="pill">Open Source PWA</span>
                </div>
                <div class="url">ngrey9.github.io/nhannt-studio/demos/payany-solana/</div>
                <div class="cg">● Data by CoinGecko API · coingecko.com/en/api</div>
              </div>
            </body></html>""", encoding="utf-8")

            def act_s6(page, dur):
                page.goto(outro_html.as_uri(), wait_until="networkidle")
                time.sleep(dur)

            action_map = {
                "s1_intro": act_s1,
                "s2_checkout": act_s2,
                "s3_links_blinks": act_s3,
                "s4_receipt": act_s4,
                "s5_safety": act_s5,
                "s6_outro": act_s6,
            }
            for sc_id, _, dur in audio_info:
                run_scene(sc_id, dur, action_map[sc_id])

            browser.close()
    finally:
        server.shutdown()

    return recorded


def assemble_video(audio_info, recorded):
    print("Encoding and muxing 1920x1080 30fps HD narrated demo video...")
    seg_files = []
    for (sc_id, mp3_path, dur), (_, webm_path, _) in zip(audio_info, recorded):
        seg_mp4 = TMP_MEDIA / f"seg_{sc_id}.mp4"
        # Trim/pad video to match audio duration cleanly + 0.35s breath
        total_dur = dur + 0.35
        cmd = [
            "ffmpeg", "-y",
            "-i", str(webm_path),
            "-i", str(mp3_path),
            "-vf", f"scale=1920:1080:flags=lanczos,fps=30,tpad=stop_mode=clone:stop_duration=4",
            "-af", "apad=pad_dur=0.35",
            "-t", f"{total_dur:.3f}",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-movflags", "+faststart",
            str(seg_mp4),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        seg_files.append(seg_mp4)

    concat_list = TMP_MEDIA / "concat.txt"
    concat_list.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in seg_files),
        encoding="utf-8",
    )
    subprocess.run([
        "ffmpeg", "-y",
        "-f", "concat", "-safe", "0", "-i", str(concat_list),
        "-c", "copy",
        "-movflags", "+faststart",
        str(VIDEO_OUT),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    final_dur = ffprobe_duration(VIDEO_OUT)
    print(f"Created HD Demo Video: {VIDEO_OUT} ({final_dur:.1f}s, {VIDEO_OUT.stat().st_size:,} bytes)")


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    if mode in ("all", "pdf"):
        build_pitch_deck_pdf()
    if mode in ("all", "video"):
        audio_info = asyncio.run(synthesize_all_audio())
        recorded = record_scene_videos(audio_info)
        assemble_video(audio_info, recorded)


if __name__ == "__main__":
    main()
