"""
NarrativeAtlas — 6-Slide Editorial Pitch Deck PDF Generator
Renders 6 landscape 16:9 (1280x720) Financial Times / Economist-grade slides
via Playwright Chromium into docs/narrativeatlas_pitch_deck.pdf and exports
QA slide PNGs to scratch/deck_qa/ for visual verification.
"""

import base64
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
SHOTS = DOCS / "screenshots"
PDF_OUT = DOCS / "narrativeatlas_pitch_deck.pdf"
QA_OUT = ROOT / "scratch" / "deck_qa"


def data_uri(path: Path, mime: str) -> str:
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def build_html() -> str:
    shot1 = data_uri(SHOTS / "01-survival-study.png", "image/png")
    shot2 = data_uri(SHOTS / "02-narrative-rotation.png", "image/png")
    shot3 = data_uri(SHOTS / "03-weekly-editorial-note.png", "image/png")
    shot4 = data_uri(SHOTS / "04-live-embed-studio.png", "image/png")
    embed_shot = data_uri(ROOT / "scratch" / "qa" / "qa-embed-standalone.png", "image/png")
    arch_svg = data_uri(DOCS / "architecture.svg", "image/svg+xml")

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Newsreader:ital,wght@0,600;0,700;1,400&display=swap" rel="stylesheet" />
<style>
  @page {{ size: 1280px 720px; margin: 0; }}
  *, *::before, *::after {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: #FBF8F3; color: #18181B; font-family: 'Inter', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  .slide {{
    width: 1280px; height: 720px; position: relative; overflow: hidden;
    background: #FBF8F3; padding: 38px 52px 44px; page-break-after: always;
    display: flex; flex-direction: column; justify-content: space-between;
  }}
  .slide:last-child {{ page-break-after: auto; }}
  .top-rule {{ position: absolute; top: 0; left: 0; right: 0; height: 6px; background: #9F1239; }}
  .serif {{ font-family: 'Newsreader', Georgia, serif; }}
  .mono {{ font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }}
  .slide-meta {{
    display: flex; justify-content: space-between; align-items: center;
    font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase;
    color: #57534E; border-bottom: 1px solid #DDD5C7; padding-bottom: 10px;
  }}
  .slide-meta .kicker {{ color: #9F1239; font-weight: 700; }}
  .slide-foot {{
    display: flex; justify-content: space-between; align-items: center;
    font-size: 11.5px; color: #57534E; border-top: 1px solid #DDD5C7; padding-top: 10px;
  }}
  .attr {{ color: #9F1239; font-weight: 700; }}
  h1 {{ margin: 0; font-family: 'Newsreader', Georgia, serif; font-weight: 700; letter-spacing: -0.025em; line-height: 1.06; }}
  h2 {{ margin: 0; font-family: 'Newsreader', Georgia, serif; font-weight: 700; font-size: 33px; line-height: 1.12; letter-spacing: -0.02em; }}
  .cover-body {{ display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 38px; align-items: center; flex: 1; padding: 14px 0; }}
  .cover-title {{ font-size: 62px; margin-bottom: 12px; }}
  .cover-title span {{ color: #9F1239; }}
  .cover-sub {{ font-family: 'Newsreader', Georgia, serif; font-style: italic; font-size: 22px; color: #57534E; line-height: 1.4; margin: 0 0 24px; }}
  .cover-badges {{ display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 22px; }}
  .badge {{ padding: 6px 12px; border: 1px solid #DDD5C7; background: #FFFFFF; border-radius: 4px; font-size: 12px; font-weight: 600; }}
  .badge.teal {{ border-color: #99F6E4; background: #F0FDFA; color: #0F766E; }}
  .badge.burg {{ border-color: #FECDD3; background: #FDF2F4; color: #9F1239; }}
  .cover-card {{ background: #FFFFFF; border: 1px solid #DDD5C7; border-top: 4px solid #18181B; border-radius: 6px; padding: 22px; box-shadow: 0 8px 24px rgba(24,24,27,0.06); }}
  .stat-row {{ display: flex; justify-content: space-between; align-items: baseline; padding: 12px 0; border-bottom: 1px solid #EFE9DF; }}
  .stat-row:last-child {{ border-bottom: none; padding-bottom: 0; }}
  .stat-lbl {{ font-size: 13px; color: #57534E; font-weight: 500; }}
  .stat-val {{ font-family: 'JetBrains Mono', monospace; font-size: 22px; font-weight: 700; }}
  .grid-2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 28px; flex: 1; align-items: center; padding: 12px 0; }}
  .grid-3 {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 18px; }}
  .card {{ background: #FFFFFF; border: 1px solid #DDD5C7; border-radius: 6px; padding: 18px 20px; }}
  .card.top-burg {{ border-top: 3px solid #9F1239; }}
  .card.top-teal {{ border-top: 3px solid #0F766E; }}
  .card.top-ochre {{ border-top: 3px solid #B45309; }}
  .card h3 {{ margin: 0 0 8px; font-family: 'Newsreader', Georgia, serif; font-size: 20px; }}
  .card p {{ margin: 0; font-size: 13.5px; line-height: 1.52; color: #3F3F46; }}
  .shot-frame {{ background: #FFFFFF; border: 1px solid #DDD5C7; border-radius: 6px; padding: 8px; box-shadow: 0 10px 28px rgba(24,24,27,0.08); }}
  .shot-frame img {{ width: 100%; height: auto; display: block; border-radius: 3px; }}
  .bullet-list {{ margin: 14px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 11px; }}
  .bullet-list li {{ padding-left: 16px; position: relative; font-size: 14px; line-height: 1.48; color: #3F3F46; }}
  .bullet-list li::before {{ content: "■"; position: absolute; left: 0; top: 1px; font-size: 9px; color: #9F1239; }}
  .pill-kpi-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }}
  .mini-kpi {{ background: #FFFFFF; border: 1px solid #DDD5C7; border-radius: 5px; padding: 12px 14px; }}
  .mini-kpi .k {{ font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.08em; color: #57534E; font-weight: 700; }}
  .mini-kpi .v {{ font-family: 'JetBrains Mono', monospace; font-size: 23px; font-weight: 700; margin-top: 2px; }}
</style>
</head>
<body>

<!-- SLIDE 1: COVER -->
<section class="slide">
  <div class="top-rule"></div>
  <div class="slide-meta">
    <span class="kicker">THE SOLANA LONG-TAIL OBSERVATORY · ISSUE NO. 01 · DEC 2026</span>
    <span class="mono">COINGECKO × SUPERTEAM · ANALYTICS, DATA &amp; MEDIA TRACK</span>
  </div>
  <div class="cover-body">
    <div>
      <h1 class="cover-title">Narrative<span>Atlas</span></h1>
      <p class="cover-sub">Solana Launchpad Liquidity Survival Study, Live Sector Narrative Rotation Tracker &amp; Embeddable Chart Studio for Crypto Writers.</p>
      <div class="cover-badges">
        <span class="badge teal">100% Keyless CoinGecko + GeckoTerminal</span>
        <span class="badge burg">3 Live Self-Updating Embed Charts</span>
        <span class="badge">Auto-Written Substack Briefings</span>
      </div>
      <p style="font-size:14px;color:#3F3F46;margin:0;line-height:1.55;">
        Turning live Solana on-chain pool forensics and cross-crypto category flows into publication-ready journalism that readers cite, embed, and share.
      </p>
    </div>
    <div class="cover-card">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;color:#9F1239;text-transform:uppercase;margin-bottom:6px;">Live Empirical Snapshot · Dec 5, 2026</div>
      <div class="stat-row">
        <span class="stat-lbl">Sampled Live Solana DEX Pools</span>
        <span class="stat-val">193</span>
      </div>
      <div class="stat-row">
        <span class="stat-lbl">&lt;24h Fresh Survival (≥$25K TVL)</span>
        <span class="stat-val" style="color:#9F1239;">9.5%</span>
      </div>
      <div class="stat-row">
        <span class="stat-lbl">30d+ Established Survivors</span>
        <span class="stat-val" style="color:#0F766E;">93.4%</span>
      </div>
      <div class="stat-row">
        <span class="stat-lbl">Narrative Regime (RWA vs Memes)</span>
        <span class="stat-val" style="color:#0F766E;">+1,144 bps</span>
      </div>
      <div class="stat-row">
        <span class="stat-lbl">Automated Unit + Live API Tests</span>
        <span class="stat-val" style="color:#B45309;">10 / 10</span>
      </div>
    </div>
  </div>
  <div class="slide-foot">
    <span>Live Studio: <strong>ngrey9.github.io/nhannt-studio/demos/narrative-atlas/</strong></span>
    <span class="attr">Data by CoinGecko API · https://www.coingecko.com/en/api</span>
  </div>
</section>

<!-- SLIDE 2: PROBLEM & INSIGHT BAR -->
<section class="slide">
  <div class="top-rule"></div>
  <div class="slide-meta">
    <span class="kicker">01 · THE EDITORIAL GAP</span>
    <span class="mono">SHOW WHAT THE NUMBERS MEAN, NOT JUST THE NUMBERS</span>
  </div>
  <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
    <h2>Crypto Media Is Drowning in Raw Tickers — and Starved for Auditable, Embeddable Insight</h2>
    <p style="font-size:15.5px;color:#3F3F46;max-width:960px;margin:12px 0 6px;line-height:1.55;">
      Solana spawns thousands of long-tail launchpad pools every day, yet researchers and Substack writers still screenshot stale spreadsheets instead of embedding verifiable, self-updating data journalism. NarrativeAtlas delivers all three pillars of CoinGecko’s Media &amp; Data brief in one Financial Times–grade observatory:
    </p>
    <div class="grid-3">
      <div class="card top-burg">
        <div class="mono" style="font-size:11px;color:#9F1239;font-weight:700;margin-bottom:6px;">PILLAR 01 · DATA STORY</div>
        <h3>Launchpad Survival Study</h3>
        <p>Empirical lifecycle cohort analysis (&lt;24h, 1–7d, 7–30d, 30d+) across PumpSwap, Raydium, Meteora, and Orca — exposing the exact Day-1 liquidity attrition curve with interactive $10K/$25K/$100K thresholds.</p>
      </div>
      <div class="card top-teal">
        <div class="mono" style="font-size:11px;color:#0F766E;font-weight:700;margin-bottom:6px;">PILLAR 02 · RESEARCH &amp; NEWSLETTER</div>
        <h3>Narrative Rotation &amp; Auto-Note</h3>
        <p>Live CoinGecko sector market-cap share (100.0% normalized), 24h relative strength spreads (bps), Flight-to-Quality index, and a deterministic 4-paragraph Substack Markdown dispatch with zero hallucinated figures.</p>
      </div>
      <div class="card top-ochre">
        <div class="mono" style="font-size:11px;color:#B45309;font-weight:700;margin-bottom:6px;">PILLAR 03 · WRITER TOOLING</div>
        <h3>Live Self-Updating Embed Studio</h3>
        <p>Drop production <code>&lt;iframe&gt;</code> widgets (<code>embed.html</code>) directly into Substack, Ghost, Medium, or Notion across Sepia, Light, and Dark print themes — or export 2× Hi-Res PNG &amp; vector SVG graphics.</p>
      </div>
    </div>
  </div>
  <div class="slide-foot">
    <span>NarrativeAtlas · Slide 2 of 6</span>
    <span class="attr">Data by CoinGecko API · https://www.coingecko.com/en/api</span>
  </div>
</section>

<!-- SLIDE 3: LAUNCHPAD SURVIVAL STUDY -->
<section class="slide">
  <div class="top-rule"></div>
  <div class="slide-meta">
    <span class="kicker">02 · EMPIRICAL ON-CHAIN STUDY</span>
    <span class="mono">GECKOTERMINAL SOLANA V2 · N=193 POOLS</span>
  </div>
  <div class="grid-2" style="grid-template-columns: 0.92fr 1.08fr;">
    <div>
      <h2>The 83.9-Point Solana Launchpad Survivorship Chasm</h2>
      <ul class="bullet-list">
        <li><strong>Brutal Day-1 Attrition:</strong> Across 193 live pools, only <strong>9.5%</strong> of fresh (&lt;24h, n=95) launches hold ≥$25K liquidity vs <strong>52.9%</strong> (1–7d), <strong>60.0%</strong> (7–30d), and <strong>93.4%</strong> of 30d+ survivors (n=76).</li>
        <li><strong>Venue Divergence:</strong> <strong>Orca</strong> leads retention at <strong>95.0%</strong> (median depth $988K) and <strong>Raydium</strong> holds <strong>78.3%</strong> ($290K median), while high-churn launch venues <strong>Meteora</strong> (33.3%) and <strong>PumpSwap</strong> (26.6%) absorb fresh issuance turnover.</li>
        <li><strong>Auditable Primary Ledger:</strong> Readers filter by venue/cohort and click any pool to inspect its 30D OHLCV chart directly in the Embed Studio.</li>
      </ul>
      <div class="pill-kpi-grid">
        <div class="mini-kpi">
          <div class="k">Orca Median Reserve</div>
          <div class="v" style="color:#0F766E;">$988.3K</div>
        </div>
        <div class="mini-kpi">
          <div class="k">PumpSwap Median Reserve</div>
          <div class="v" style="color:#9F1239;">$2.1K</div>
        </div>
      </div>
    </div>
    <div class="shot-frame">
      <img src="{shot1}" alt="NarrativeAtlas Launchpad Survival Study Screenshot" />
    </div>
  </div>
  <div class="slide-foot">
    <span>NarrativeAtlas · Slide 3 of 6</span>
    <span class="attr">Data by CoinGecko API · https://www.coingecko.com/en/api</span>
  </div>
</section>

<!-- SLIDE 4: NARRATIVE ROTATION & WEEKLY NOTE -->
<section class="slide">
  <div class="top-rule"></div>
  <div class="slide-meta">
    <span class="kicker">03 · LIVE NARRATIVE ROTATION &amp; AUTO-DISPATCH</span>
    <span class="mono">COINGECKO PUBLIC API V3 · CATEGORIES &amp; MARKETS</span>
  </div>
  <div class="grid-2" style="grid-template-columns: 1fr 1fr; padding: 6px 0;">
    <div style="display:flex;flex-direction:column;gap:10px;">
      <h2 style="font-size:29px;">Flight-to-Quality Rotation &amp; 1-Click Substack Briefings</h2>
      <p style="font-size:13.2px;color:#3F3F46;margin:0;line-height:1.48;">
        Real CoinGecko category data shows a textbook <strong>Flight-to-Quality (-47)</strong> regime: <strong>Tokenized RWA</strong> ($67.25B, 37.4% share) outperformed <strong>Solana Memecoins</strong> ($1.55B) by <strong>+1,144 bps</strong> over 24h while Solana Memecoins posted the highest turnover velocity (<strong>35.4%</strong> Vol/MCap).
      </p>
      <div class="shot-frame" style="padding:6px;">
        <img src="{shot2}" alt="Narrative Rotation Chart" style="max-height:350px;object-fit:contain;margin:0 auto;" />
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="shot-frame" style="padding:6px;">
        <img src="{shot3}" alt="Auto-Written Weekly Research Note" style="max-height:385px;object-fit:contain;margin:0 auto;" />
      </div>
      <div class="card top-teal" style="padding:12px 15px;">
        <p style="font-size:12.8px;"><strong>Zero-Hallucination Prose Engine:</strong> Every bold metric, bps spread, and Markdown table row in the 4-paragraph newsletter note is computed deterministically from live CoinGecko API payloads — ready for 1-click <strong>Copy Markdown</strong> or <strong>.md download</strong>.</p>
      </div>
    </div>
  </div>
  <div class="slide-foot">
    <span>NarrativeAtlas · Slide 4 of 6</span>
    <span class="attr">Data by CoinGecko API · https://www.coingecko.com/en/api</span>
  </div>
</section>

<!-- SLIDE 5: LIVE EMBED STUDIO -->
<section class="slide">
  <div class="top-rule"></div>
  <div class="slide-meta">
    <span class="kicker">04 · LIVE CHART EMBED STUDIO (EMBED.HTML)</span>
    <span class="mono">SUBSTACK · GHOST · MEDIUM · NOTION · 2× PNG &amp; SVG</span>
  </div>
  <div class="grid-2" style="grid-template-columns: 1.08fr 0.92fr;">
    <div class="shot-frame">
      <img src="{shot4}" alt="Live Chart Embed Studio" />
    </div>
    <div style="display:flex;flex-direction:column;gap:14px;">
      <h2>Charts That Stay Fresh After You Hit Publish</h2>
      <ul class="bullet-list" style="margin-top:4px;">
        <li><strong>3 Live Chart Types:</strong> <code>narrative-bars</code>, <code>survival-curve</code>, and <code>pool-ohlcv</code> (supports any canonical or custom Solana pool address).</li>
        <li><strong>3 Editorial Themes:</strong> <em>Editorial Sepia</em>, <em>Clean Light</em>, and <em>Midnight Dark</em> — instant snapshot first paint + live silent CoinGecko API refresh.</li>
        <li><strong>Built-in Attribution:</strong> Every rendered <code>&lt;iframe&gt;</code>, SVG, and 2× PNG carries clickable <strong>Data by CoinGecko API</strong> attribution.</li>
      </ul>
      <div class="shot-frame">
        <img src="{embed_shot}" alt="Standalone Embed Widget" />
      </div>
    </div>
  </div>
  <div class="slide-foot">
    <span>NarrativeAtlas · Slide 5 of 6</span>
    <span class="attr">Data by CoinGecko API · https://www.coingecko.com/en/api</span>
  </div>
</section>

<!-- SLIDE 6: ARCHITECTURE & VERIFICATION -->
<section class="slide">
  <div class="top-rule"></div>
  <div class="slide-meta">
    <span class="kicker">05 · ARCHITECTURE, KEYLESS SECURITY &amp; VERIFICATION</span>
    <span class="mono">ZERO DEPENDENCIES · ZERO HARDCODED KEYS · 10/10 TESTS</span>
  </div>
  <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;">
    <div class="shot-frame" style="padding:6px;">
      <img src="{arch_svg}" alt="NarrativeAtlas Architecture Diagram" style="max-height:430px;object-fit:contain;margin:0 auto;" />
    </div>
    <div class="grid-3" style="margin-top:0;">
      <div class="card top-teal" style="padding:12px 15px;">
        <div class="mono" style="font-size:11px;color:#0F766E;font-weight:700;">LIVE STUDIO &amp; EMBED</div>
        <p style="font-size:12px;margin-top:4px;"><code>demos/narrative-atlas/</code> &amp; <code>embed.html</code> deployed static on GitHub Pages — zero backend ops.</p>
      </div>
      <div class="card top-burg" style="padding:12px 15px;">
        <div class="mono" style="font-size:11px;color:#9F1239;font-weight:700;">100% KEYLESS + BYOK</div>
        <p style="font-size:12px;margin-top:4px;">Zero hardcoded API keys. Runs via CoinGecko Public v3 + GeckoTerminal v2 with optional in-memory BYOK modal.</p>
      </div>
      <div class="card top-ochre" style="padding:12px 15px;">
        <div class="mono" style="font-size:11px;color:#B45309;font-weight:700;">VERIFIED QUALITY</div>
        <p style="font-size:12px;margin-top:4px;">10/10 Node unit + live API tests passing, 0 Playwright console errors, 0 desktop &amp; mobile overflow.</p>
      </div>
    </div>
  </div>
  <div class="slide-foot">
    <span>GitHub: <strong>github.com/ngrey9/nhannt-studio/tree/main/projects/narrative-atlas</strong></span>
    <span class="attr">Data by CoinGecko API · https://www.coingecko.com/en/api</span>
  </div>
</section>

</body>
</html>"""


def main():
    QA_OUT.mkdir(parents=True, exist_ok=True)
    html_path = QA_OUT / "deck.html"
    html_path.write_text(build_html(), encoding="utf-8")

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=2)
        page.goto(html_path.as_uri(), wait_until="networkidle")
        page.wait_for_timeout(800)

        # Save PDF (6 landscape slides)
        page.pdf(
            path=str(PDF_OUT),
            width="1280px",
            height="720px",
            print_background=True,
            margin={"top": "0px", "right": "0px", "bottom": "0px", "left": "0px"},
        )
        print(f"Generated 6-slide PDF: {PDF_OUT} ({PDF_OUT.stat().st_size // 1024} KB)")

        # Export QA PNG of each slide for visual verification
        slides = page.locator("section.slide")
        count = slides.count()
        assert count == 6, f"Expected 6 slides, found {count}"
        for i in range(count):
            slides.nth(i).screenshot(path=str(QA_OUT / f"slide-{i+1}.png"))
        print(f"Exported {count} slide QA previews into {QA_OUT}")
        browser.close()


if __name__ == "__main__":
    main()
