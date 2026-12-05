"""
NarrativeAtlas — 90-Second Broadcast HD Demo Video Builder (1920x1080, 30fps)
Voice: en-GB-SoniaNeural (crisp Financial Times editorial documentary narration)
Records real live interactive browser scenes at 1920x1080 synced to exact voiceover
segment timings, adds crisp editorial intro & outro title cards, and muxes to
narrativeatlas_demo_90s.mp4 (H.264 + AAC, faststart).
"""

import asyncio
import http.server
import socketserver
import subprocess
import threading
import time
from pathlib import Path
import edge_tts
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
WORK_DIR = ROOT / "scratch" / "video_build"
OUT_MP4 = ROOT / "narrativeatlas_demo_90s.mp4"

VOICE = "en-GB-SoniaNeural"

# 7 timed documentary narration segments (~90 seconds total)
SEGMENTS = [
    (
        "01_intro",
        "Welcome to NarrativeAtlas — a Financial Times inspired Solana data-journalism observatory and live embeddable chart studio, powered completely keyless by the CoinGecko and GeckoTerminal APIs.",
    ),
    (
        "02_survival",
        "Solana spawns thousands of launchpad pools daily, yet raw ticker lists hide what matters. Across 193 live pools on PumpSwap, Raydium, Meteora, and Orca, our empirical study reveals an eighty-four percentage-point survivorship chasm: only nine point five percent of fresh launches under twenty-four hours hold twenty-five thousand dollars in liquidity, versus ninety-three point four percent of thirty-day survivors.",
    ),
    (
        "03_thresholds",
        "Readers can toggle live survival thresholds between ten, twenty-five, and one hundred thousand dollars, compare venue depth against daily volume-to-reserve turnover, and audit every underlying Solana pool in our filterable on-chain ledger.",
    ),
    (
        "04_narrative",
        "In Section Two, NarrativeAtlas tracks real-time capital rotation across nine CoinGecko categories with market-cap shares normalized strictly to one hundred percent. Today's Flight-to-Quality regime scores minus forty-seven, as Tokenized Real World Assets outperform Solana Memecoins by over eleven hundred basis points.",
    ),
    (
        "05_memo",
        "Directly below the charts, our deterministic editorial engine synthesizes a publication-ready four-paragraph weekly Solana research note — complete with CoinGecko attribution and one-click Markdown export for Substack and Ghost.",
    ),
    (
        "06_studio",
        "Finally, our Live Chart Embed Studio turns every insight into self-updating iframe widgets via embed dot HTML. Writers switch between Narrative Rotation, Launchpad Survival, and thirty-day Solana pool OHLCV charts across Sepia, Light, and Midnight Dark themes — or export two-X high-resolution PNG and SVG graphics.",
    ),
    (
        "07_outro",
        "Zero hardcoded keys, ten out of ten automated tests passing, and live on GitHub Pages. Explore NarrativeAtlas today — data by CoinGecko API.",
    ),
]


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


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


async def generate_narration():
    audio_dir = WORK_DIR / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    durations = {}
    audio_files = []
    for seg_id, text in SEGMENTS:
        mp3_path = audio_dir / f"{seg_id}.mp3"
        comm = edge_tts.Communicate(text, VOICE, rate="+4%")
        await comm.save(str(mp3_path))
        dur = ffprobe_duration(mp3_path)
        durations[seg_id] = dur
        audio_files.append(mp3_path)
        print(f"  TTS {seg_id}: {dur:.2f}s")

    # Concatenate all audio clips with clean 0.45s editorial pause between segments
    concat_inputs = []
    filter_parts = []
    idx = 0
    for i, mp3 in enumerate(audio_files):
        concat_inputs.extend(["-i", str(mp3)])
        filter_parts.append(f"[{idx}:a]apad=pad_dur=0.45[a{i}]")
        idx += 1
    mix_inputs = "".join(f"[a{i}]" for i in range(len(audio_files)))
    filter_complex = ";".join(filter_parts) + f";{mix_inputs}concat=n={len(audio_files)}:v=0:a=1[outa]"

    full_audio = WORK_DIR / "narration_full.m4a"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            *concat_inputs,
            "-filter_complex",
            filter_complex,
            "-map",
            "[outa]",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            str(full_audio),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    total_dur = ffprobe_duration(full_audio)
    print(f"Combined narration duration: {total_dur:.2f}s")
    return full_audio, durations, total_dur


def render_title_card(page, html: str, out_png: Path):
    card_file = WORK_DIR / f"{out_png.stem}.html"
    card_file.write_text(html, encoding="utf-8")
    page.goto(card_file.as_uri(), wait_until="networkidle")
    page.wait_for_timeout(400)
    page.screenshot(path=str(out_png))


def intro_card_html() -> str:
    return """<!DOCTYPE html><html><head><meta charset="utf-8">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=JetBrains+Mono:wght@600;700&family=Newsreader:ital,wght@0,700;1,400&display=swap" rel="stylesheet">
    <style>
      body{margin:0;width:1920px;height:1080px;background:#FBF8F3;color:#18181B;font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:space-between;padding:74px 110px;box-sizing:border-box;border-top:12px solid #9F1239;}
      .top{display:flex;justify-content:space-between;font-size:17px;letter-spacing:.14em;text-transform:uppercase;color:#57534E;border-bottom:2px solid #DDD5C7;padding-bottom:18px;}
      .mid{display:flex;flex-direction:column;gap:24px;}
      h1{margin:0;font-family:'Newsreader',Georgia,serif;font-size:112px;line-height:1;letter-spacing:-.03em;}
      h1 span{color:#9F1239;}
      .sub{margin:0;font-family:'Newsreader',Georgia,serif;font-style:italic;font-size:36px;color:#57534E;max-width:1300px;line-height:1.35;}
      .pills{display:flex;gap:18px;margin-top:16px;}
      .pill{background:#FFFFFF;border:1.5px solid #DDD5C7;padding:14px 24px;border-radius:6px;font-size:20px;font-weight:600;}
      .pill.t{border-color:#99F6E4;background:#F0FDFA;color:#0F766E;}
      .pill.b{border-color:#FECDD3;background:#FDF2F4;color:#9F1239;}
      .bot{display:flex;justify-content:space-between;font-size:20px;color:#57534E;border-top:2px solid #DDD5C7;padding-top:20px;}
      .cg{color:#9F1239;font-weight:700;}
    </style></head><body>
      <div class="top"><span style="color:#9F1239;font-weight:700;">THE SOLANA LONG-TAIL OBSERVATORY · VOL. 01 · DEC 2026</span><span style="font-family:'JetBrains Mono',monospace;">COINGECKO × SUPERTEAM</span></div>
      <div class="mid">
        <h1>Narrative<span>Atlas</span></h1>
        <p class="sub">Solana Launchpad Liquidity Survival Study, Live Sector Narrative Rotation Tracker &amp; Live Embeddable Chart Studio for Crypto Writers.</p>
        <div class="pills">
          <div class="pill b">193 Live Solana DEX Pools</div>
          <div class="pill t">9 CoinGecko Market Narratives</div>
          <div class="pill">Live Self-Updating embed.html Studio</div>
        </div>
      </div>
      <div class="bot"><span>Long Tail: Analytics, Data &amp; Media Track</span><span class="cg">Data by CoinGecko API · https://www.coingecko.com/en/api</span></div>
    </body></html>"""


def outro_card_html() -> str:
    return """<!DOCTYPE html><html><head><meta charset="utf-8">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=JetBrains+Mono:wght@600;700&family=Newsreader:ital,wght@0,700;1,400&display=swap" rel="stylesheet">
    <style>
      body{margin:0;width:1920px;height:1080px;background:#18181B;color:#FBF8F3;font-family:'Inter',sans-serif;display:flex;flex-direction:column;justify-content:space-between;padding:74px 110px;box-sizing:border-box;border-top:12px solid #9F1239;}
      .top{display:flex;justify-content:space-between;font-size:17px;letter-spacing:.14em;text-transform:uppercase;color:#A1A1AA;border-bottom:1px solid #3F3F46;padding-bottom:18px;}
      .mid{display:flex;flex-direction:column;gap:22px;}
      h1{margin:0;font-family:'Newsreader',Georgia,serif;font-size:88px;line-height:1.05;}
      h1 span{color:#FB7185;}
      .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:18px;}
      .card{background:#23242B;border:1px solid #3F3F46;border-top:4px solid #2DD4BF;border-radius:8px;padding:24px 28px;}
      .card.b{border-top-color:#FB7185;}
      .card.o{border-top-color:#FBBF24;}
      .k{font-family:'JetBrains Mono',monospace;font-size:14px;color:#A1A1AA;text-transform:uppercase;letter-spacing:.08em;}
      .v{font-family:'JetBrains Mono',monospace;font-size:21px;font-weight:700;margin-top:10px;color:#FFFFFF;word-break:break-all;}
      .bot{display:flex;justify-content:space-between;font-size:20px;color:#A1A1AA;border-top:1px solid #3F3F46;padding-top:20px;}
      .cg{color:#FB7185;font-weight:700;}
    </style></head><body>
      <div class="top"><span>NARRATIVEATLAS · OPEN-SOURCE SOLANA DATA JOURNALISM</span><span style="font-family:'JetBrains Mono',monospace;">100% KEYLESS · 10/10 TESTS PASSING</span></div>
      <div class="mid">
        <h1>Explore <span>NarrativeAtlas</span> Live</h1>
        <div class="grid">
          <div class="card b"><div class="k">Live Editorial Studio</div><div class="v">ngrey9.github.io/nhannt-studio/demos/narrative-atlas/</div></div>
          <div class="card"><div class="k">Live Embeddable Widget</div><div class="v">.../demos/narrative-atlas/embed.html</div></div>
          <div class="card o"><div class="k">Open-Source Repo</div><div class="v">github.com/ngrey9/nhannt-studio/tree/main/projects/narrative-atlas</div></div>
        </div>
      </div>
      <div class="bot"><span>CoinGecko × Superteam — Long Tail: Analytics, Data &amp; Media</span><span class="cg">Data by CoinGecko API · https://www.coingecko.com/en/api</span></div>
    </body></html>"""


def make_still_clip(png_path: Path, duration: float, out_mp4: Path):
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loop",
            "1",
            "-i",
            str(png_path),
            "-t",
            f"{duration:.3f}",
            "-vf",
            "scale=1920:1080,fps=30,format=yuv420p",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "18",
            str(out_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def record_live_walkthrough(base_url: str, durations: dict) -> Path:
    """Records segments 02 through 06 continuously in a real 1920x1080 Chromium session."""
    vid_dir = WORK_DIR / "raw_video"
    vid_dir.mkdir(parents=True, exist_ok=True)
    pad = 0.45

    with sync_playwright() as p:
        browser = p.chromium.launch()
        # First render crisp intro & outro title cards
        card_ctx = browser.new_context(viewport={"width": 1920, "height": 1080})
        card_page = card_ctx.new_page()
        render_title_card(card_page, intro_card_html(), WORK_DIR / "card_intro.png")
        render_title_card(card_page, outro_card_html(), WORK_DIR / "card_outro.png")
        card_ctx.close()

        # Now record live interactive browser walkthrough at native 1920x1080
        ctx = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            record_video_dir=str(vid_dir),
            record_video_size={"width": 1920, "height": 1080},
        )
        page = ctx.new_page()
        page.goto(f"{base_url}/index.html", wait_until="networkidle")
        page.wait_for_selector("#survivalCohortChart svg", timeout=10000)

        # --- Segment 02: Launchpad Survival Study overview ---
        d02 = durations["02_survival"] + pad
        print(f"  Recording 02_survival ({d02:.2f}s)...")
        time.sleep(d02 * 0.55)
        page.evaluate("window.scrollTo({ top: 180, behavior: 'smooth' })")
        time.sleep(d02 * 0.45)

        # --- Segment 03: Interactive thresholds & auditable pool ledger ---
        d03 = durations["03_thresholds"] + pad
        print(f"  Recording 03_thresholds ({d03:.2f}s)...")
        page.evaluate("window.scrollTo({ top: 0, behavior: 'smooth' })")
        time.sleep(1.0)
        page.click('#thresholdToggle [data-threshold="10000"]')
        time.sleep(2.2)
        page.click('#thresholdToggle [data-threshold="100000"]')
        time.sleep(2.4)
        page.click('#thresholdToggle [data-threshold="25000"]')
        time.sleep(1.2)
        page.evaluate("window.scrollTo({ top: 960, behavior: 'smooth' })")
        rem03 = max(1.0, d03 - 6.8)
        time.sleep(rem03 * 0.5)
        page.click('#venueFilterPills [data-venue="Orca"]')
        time.sleep(rem03 * 0.5)

        # --- Segment 04: Narrative Rotation Tracker ---
        d04 = durations["04_narrative"] + pad
        print(f"  Recording 04_narrative ({d04:.2f}s)...")
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        page.click("#tabBtnNarrative")
        page.wait_for_selector("#narrativeBarChart svg", timeout=8000)
        time.sleep(d04 * 0.52)
        page.click('#narrativeModeToggle [data-mode="share"]')
        time.sleep(d04 * 0.28)
        page.click('#narrativeModeToggle [data-mode="spread"]')
        time.sleep(d04 * 0.20)

        # --- Segment 05: Auto-Written Weekly Research Note ---
        d05 = durations["05_memo"] + pad
        print(f"  Recording 05_memo ({d05:.2f}s)...")
        page.locator("#editorialMemoCard").scroll_into_view_if_needed()
        time.sleep(d05 * 0.65)
        page.click("#copyMarkdownBtn")
        time.sleep(d05 * 0.35)

        # --- Segment 06: Live Chart Embed Studio ---
        d06 = durations["06_studio"] + pad
        print(f"  Recording 06_studio ({d06:.2f}s)...")
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        page.click("#tabBtnStudio")
        time.sleep(3.2)
        # Switch to Survival Curve (Sepia)
        page.select_option("#studioChartType", "survival-curve")
        time.sleep(3.6)
        # Switch to Pool 30D OHLCV (Midnight Dark)
        page.select_option("#studioChartType", "pool-ohlcv")
        page.click('#studioThemeSwatches [data-theme="dark"]')
        time.sleep(4.2)
        # Switch back to Narrative Rotation Light & click Copy Iframe
        page.click('#studioThemeSwatches [data-theme="sepia"]')
        page.select_option("#studioChartType", "narrative-bars")
        time.sleep(1.5)
        page.evaluate("window.scrollTo({ top: 240, behavior: 'smooth' })")
        page.click("#copyIframeBtn")
        rem06 = max(1.5, d06 - 12.5)
        time.sleep(rem06)

        video_path = Path(page.video.path())
        ctx.close()
        browser.close()
        return video_path


def main():
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    print("1/4 Generating British editorial voiceover via Edge TTS...")
    full_audio, durations, total_audio_dur = asyncio.run(generate_narration())

    print("2/4 Recording live 1920x1080 interactive browser demo...")
    server, port = start_server()
    try:
        raw_webm = record_live_walkthrough(f"http://127.0.0.1:{port}", durations)
    finally:
        server.shutdown()

    print("3/4 Rendering intro/outro cards & assembling seamless 1920x1080 H.264 stream...")
    pad = 0.45
    intro_dur = durations["01_intro"] + pad
    outro_dur = durations["07_outro"] + pad + 0.6
    middle_target = max(10.0, total_audio_dur - intro_dur - outro_dur + 0.6)

    intro_mp4 = WORK_DIR / "intro.mp4"
    outro_mp4 = WORK_DIR / "outro.mp4"
    mid_mp4 = WORK_DIR / "middle.mp4"

    make_still_clip(WORK_DIR / "card_intro.png", intro_dur, intro_mp4)
    make_still_clip(WORK_DIR / "card_outro.png", outro_dur, outro_mp4)

    raw_dur = ffprobe_duration(raw_webm)
    pts_scale = middle_target / raw_dur if raw_dur > 0 else 1.0
    print(f"  Raw walkthrough {raw_dur:.2f}s -> matched to {middle_target:.2f}s (scale {pts_scale:.3f})")

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw_webm),
            "-vf",
            f"setpts={pts_scale:.5f}*PTS,scale=1920:1080,fps=30,format=yuv420p",
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "18",
            str(mid_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    concat_list = WORK_DIR / "concat.txt"
    concat_list.write_text(
        f"file '{intro_mp4.as_posix()}'\nfile '{mid_mp4.as_posix()}'\nfile '{outro_mp4.as_posix()}'\n",
        encoding="utf-8",
    )

    video_only = WORK_DIR / "video_only.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-r",
            "30",
            "-crf",
            "18",
            str(video_only),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    print("4/4 Muxing final HD MP4 with narration & extracting QA frames...")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(video_only),
            "-i",
            str(full_audio),
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(OUT_MP4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    final_dur = ffprobe_duration(OUT_MP4)
    size_mb = OUT_MP4.stat().st_size / (1024 * 1024)
    print(f"DONE: {OUT_MP4} | {final_dur:.2f}s | {size_mb:.2f} MB")

    # Extract 4 QA frames across timeline for visual inspection
    frames_dir = WORK_DIR / "qa_frames"
    frames_dir.mkdir(exist_ok=True)
    for label, ts in [("intro", 2), ("survival", 18), ("narrative", 52), ("studio", 74), ("outro", max(5, int(final_dur - 2)))]:
        subprocess.run(
            ["ffmpeg", "-y", "-ss", str(ts), "-i", str(OUT_MP4), "-frames:v", "1", str(frames_dir / f"frame_{label}.png")],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    print(f"Extracted QA frames to {frames_dir}")


if __name__ == "__main__":
    main()
