import argparse
import asyncio
import json
import shutil
import subprocess
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import edge_tts
import pymupdf

ROOT = Path(__file__).resolve().parent.parent
SOURCE_VIDEO = ROOT / "video" / "gemini_generated_video (3).mp4"
SENYA_AUDIO = ROOT / "Naruto_-_Itachi_Theme_Song_-_Senya_(mp3.pm).mp3"
SPEECH_AUDIO = ROOT / "itachi-speech.mp3"
SKILL_VIDEO = ROOT / "gemini_generated_video_82c7a5d4.mp4"
INTRO_VIDEO = ROOT / "video" / "Boruto - Naruto the Movie (29).mp4"
BACKDROP_IMAGE = ROOT / "Gemini_Generated_Image.png"
CROW_SOURCE_IMAGE = ROOT / "dark-scene-crows-outdoors.jpg"
CERTS_SRC = ROOT / "certificates"
FONTS_SRC = ROOT / ".claude" / "skills" / "canvas-design" / "canvas-fonts"

PUBLIC = ROOT / "public"
OUT_FRAMES = PUBLIC / "frames"
OUT_MEDIA = PUBLIC / "media"
OUT_AUDIO = PUBLIC / "audio"
OUT_CERTS = PUBLIC / "certificates"
OUT_FONTS = PUBLIC / "fonts"
TIMELINE_JSON = ROOT / "src" / "data" / "generatedTimeline.json"

ITACHI_VOICE = "en-US-ChristopherNeural"
ITACHI_SPEECH_TEXT = (
    "Do not look only at the surface... Look deeper into what runs beneath the hood. "
    "I am walking you through Benjamin Vijayaraj's AI Engineering and AI Infrastructure architecture. "
    "Below this quiet street, you will explore bare-metal CUDA C plus plus seventeen GPU kernels "
    "engineered on Turing silicon, reaching two point seven tera-ops in quantized prefill "
    "and one hundred sixty-nine gigabytes per second in decode. "
    "Further down, discover hierarchical multi-agent systems built with LangGraph and Model Context Protocol, "
    "asynchronous PostgreSQL services, twenty-nine verified core systems disciplines, "
    "and official NVIDIA, AWS, and IBM credentials. Everything here is proven in source code. Observe carefully."
)

CHAPTERS = [
    {
        "id": "chapter-1",
        "index": 1,
        "title": "Konoha Vigil",
        "subtitle": "CUDA Kernels · Quantized LLM Inference · Agentic AI",
        "caption": "Listening to what lies beneath the surface: bare-metal CUDA kernels, quantized LLM inference, and multi-agent infrastructure.",
        "metrics": ["sm_75 Turing", "33 Public Repos", "B.Tech ECE"],
        "scrollStart": 0.0,
        "scrollEnd": 0.34,
        "videoTimestampSec": 0.0,
    },
    {
        "id": "chapter-2",
        "index": 2,
        "title": "Silicon Architecture",
        "subtitle": "2.70 TOPS W4A8 · 169 GB/s Decode · 321 GFLOPS MatMul",
        "caption": "Exploring INT4 & INT8 kernels, FlashDecoding, PagedAttention, and RadixCache built from scratch in C++17.",
        "metrics": ["2.70 TOPS W4A8", "169 GB/s Q4_0", "321 GFLOPS MatMul"],
        "scrollStart": 0.34,
        "scrollEnd": 0.68,
        "videoTimestampSec": 3.4,
    },
    {
        "id": "chapter-3",
        "index": 3,
        "title": "Autonomous Systems",
        "subtitle": "LangGraph · Model Context Protocol · AWS Serverless",
        "caption": "Inspecting production multi-agent SDKs, PostgreSQL async services, 29 core disciplines, and verified certifications.",
        "metrics": ["156 Tests Passed", "MCP stdio/SSE/HTTP", "4 Verified Certs"],
        "scrollStart": 0.68,
        "scrollEnd": 1.0,
        "videoTimestampSec": 6.8,
    },
]

CERT_MAP = [
    ("NVIDIA  LLM  Workshop Certificate.pdf", "nvidia-llm"),
    ("AWS.pdf", "aws-cloud"),
    ("23BEC7152_ADVANCEGENAIPROFFESIONAL (1).pdf", "ibm-advanced-genai"),
    ("IBMCE CEGENAI1IN Certificate _ IBM Career Education Program (1).pdf", "ibm-genai-cegenai1in"),
    ("IBM AI Workshop Certificate.pdf", "ibm-ai-fundamentals"),
]

FONTS_TO_COPY = [
    "BricolageGrotesque-Regular.ttf",
    "BricolageGrotesque-Bold.ttf",
    "InstrumentSans-Regular.ttf",
    "InstrumentSans-Bold.ttf",
    "InstrumentSans-Italic.ttf",
    "JetBrainsMono-Regular.ttf",
    "JetBrainsMono-Bold.ttf",
    "Tektur-Regular.ttf",
    "Tektur-Medium.ttf",
]


def run(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{proc.stderr}")
    return proc.stdout.strip()


def probe_duration(path: Path) -> float:
    out = run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ]
    )
    return float(out)


def copy_fonts() -> None:
    OUT_FONTS.mkdir(parents=True, exist_ok=True)
    for name in FONTS_TO_COPY:
        src = FONTS_SRC / name
        if not src.exists():
            raise FileNotFoundError(f"Missing font: {src}")
        shutil.copy2(src, OUT_FONTS / name)
    print(f"[fonts] Copied {len(FONTS_TO_COPY)} font files to {OUT_FONTS}")


def process_certificates() -> None:
    OUT_CERTS.mkdir(parents=True, exist_ok=True)
    for src_name, slug in CERT_MAP:
        src_pdf = CERTS_SRC / src_name
        if not src_pdf.exists():
            raise FileNotFoundError(f"Missing certificate PDF: {src_pdf}")
        shutil.copy2(src_pdf, OUT_CERTS / f"{slug}.pdf")
        doc = pymupdf.open(src_pdf)
        page = doc[0]
        pix = page.get_pixmap(matrix=pymupdf.Matrix(2.2, 2.2), alpha=False)
        pix.save(str(OUT_CERTS / f"{slug}.png"))
        doc.close()
    print(f"[certificates] Rendered {len(CERT_MAP)} PDFs + PNG previews to {OUT_CERTS}")


async def _synth_itachi_edge(text: str, out_raw: Path) -> None:
    communicate = edge_tts.Communicate(text, ITACHI_VOICE, rate="-10%", pitch="-12Hz")
    await communicate.save(str(out_raw))


def synthesize_itachi_speech(out_mp3: Path) -> None:
    tmp_raw = ROOT / "scripts" / "_tmp" / "itachi_speech_raw.mp3"
    tmp_raw.parent.mkdir(parents=True, exist_ok=True)
    ok = False
    for _ in range(3):
        try:
            asyncio.run(_synth_itachi_edge(ITACHI_SPEECH_TEXT, tmp_raw))
            if tmp_raw.exists() and tmp_raw.stat().st_size > 10000:
                ok = True
                break
        except Exception:
            time.sleep(1.2)
    if not ok:
        tmp_wav = tmp_raw.with_suffix(".wav")
        safe = ITACHI_SPEECH_TEXT.replace("'", "''")
        ps = (
            "Add-Type -AssemblyName System.Speech; "
            "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            "$s.SelectVoice('Microsoft David Desktop'); "
            "$s.Rate = -2; "
            f"$s.SetOutputToWaveFile('{tmp_wav}'); "
            f"$s.Speak('{safe}'); "
            "$s.Dispose()"
        )
        run(["powershell", "-NoProfile", "-Command", ps])
        tmp_raw = tmp_wav

    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(tmp_raw),
            "-af",
            "equalizer=f=170:width_type=o:width=2:g=3,highpass=f=65,acompressor=threshold=-19dB:ratio=3:attack=10:release=140,loudnorm=I=-16:TP=-1.5",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(out_mp3),
        ]
    )
    print(f"[audio] Synthesized Itachi stoic explanation to {out_mp3}")


def build_hero_assets() -> dict:
    for req in (SOURCE_VIDEO, SENYA_AUDIO):
        if not req.exists():
            raise FileNotFoundError(f"Missing hero input: {req}")

    OUT_MEDIA.mkdir(parents=True, exist_ok=True)
    OUT_AUDIO.mkdir(parents=True, exist_ok=True)
    if OUT_FRAMES.exists():
        shutil.rmtree(OUT_FRAMES)
    OUT_FRAMES.mkdir(parents=True, exist_ok=True)

    # Mild normalized Itachi Senya background theme for the website
    senya_mp3 = OUT_AUDIO / "senya-theme.mp3"
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(SENYA_AUDIO),
            "-af",
            "afade=t=in:st=0:d=1.8,loudnorm=I=-24:TP=-2.0",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(senya_mp3),
        ]
    )
    print(f"[audio] Exported mild Senya theme to {senya_mp3}")

    speech_out = OUT_AUDIO / "itachi-speech.mp3"
    if SPEECH_AUDIO.exists():
        shutil.copy2(SPEECH_AUDIO, speech_out)
        print(f"[audio] Copied custom speech track to {speech_out}")
    else:
        synthesize_itachi_speech(speech_out)
    has_speech = speech_out.exists()
    speech_dur = probe_duration(speech_out) if has_speech else 0.0

    # Clean hero video cropped away from bottom-right Gemini sparkle
    extended_mp4 = OUT_MEDIA / "village-extended.mp4"
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(SOURCE_VIDEO),
            "-vf",
            "crop=1136:639:0:0,scale=1280:720:flags=lanczos,fps=24,format=yuv420p",
            "-an",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            "-preset",
            "medium",
            "-movflags",
            "+faststart",
            str(extended_mp4),
        ]
    )
    total_dur = probe_duration(extended_mp4)
    print(f"[video] Exported Konoha hero video: {extended_mp4} ({total_dur:.2f}s)")

    # Modal showcase clip looping Konoha softly over full Itachi voiceover + mild Senya bed
    narrated_mp4 = OUT_MEDIA / "village-showcase-narrated.mp4"
    modal_dur = max(total_dur, round(speech_dur + 1.5, 2))
    fade_out_start = max(0.5, modal_dur - 1.5)
    run(
        [
            "ffmpeg",
            "-y",
            "-stream_loop",
            "-1",
            "-i",
            str(extended_mp4),
            "-i",
            str(senya_mp3),
            "-i",
            str(speech_out),
            "-filter_complex",
            f"[1:a]volume=0.16,afade=t=out:st={fade_out_start:.2f}:d=1.4[bgm];[2:a]adelay=400|400,volume=1.0[sp];[bgm][sp]amix=inputs=2:duration=first:normalize=0[aout]",
            "-map",
            "0:v",
            "-map",
            "[aout]",
            "-t",
            f"{modal_dur:.2f}",
            "-c:v",
            "libx264",
            "-crf",
            "19",
            "-preset",
            "medium",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(narrated_mp4),
        ]
    )

    poster_webp = OUT_MEDIA / "village-poster.webp"
    run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            "0.15",
            "-i",
            str(extended_mp4),
            "-frames:v",
            "1",
            "-c:v",
            "libwebp",
            "-quality",
            "88",
            str(poster_webp),
        ]
    )

    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(extended_mp4),
            "-vf",
            "fps=15,scale=960:540:flags=lanczos",
            "-c:v",
            "libwebp",
            "-quality",
            "82",
            str(OUT_FRAMES / "frame_%03d.webp"),
        ]
    )
    frames = sorted(OUT_FRAMES.glob("frame_*.webp"))
    frame_count = len(frames)
    print(f"[frames] Extracted {frame_count} Itachi Konoha WebP frames to {OUT_FRAMES}")

    timeline = {
        "totalDurationSec": round(total_dur, 2),
        "frameCount": frame_count,
        "framePattern": "/frames/frame_{index}.webp",
        "poster": "/media/village-poster.webp",
        "extendedVideo": "/media/village-extended.mp4",
        "narratedVideo": "/media/village-showcase-narrated.mp4",
        "themeAudioSrc": "/audio/senya-theme.mp3",
        "speechAudioSrc": "/audio/itachi-speech.mp3" if has_speech else None,
        "chapters": CHAPTERS,
    }
    TIMELINE_JSON.parent.mkdir(parents=True, exist_ok=True)
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2), encoding="utf-8")
    print(f"[manifest] Wrote {TIMELINE_JSON}")
    return timeline


def build_skill_video() -> None:
    if not SKILL_VIDEO.exists():
        raise FileNotFoundError(f"Missing Sharingan skills video: {SKILL_VIDEO}")
    OUT_MEDIA.mkdir(parents=True, exist_ok=True)
    out_mp4 = OUT_MEDIA / "skills-spin.mp4"
    out_poster = OUT_MEDIA / "skills-spin-poster.webp"

    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(SKILL_VIDEO),
            "-vf",
            "delogo=x=1124:y=564:w=72:h=72,format=yuv420p",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            "-preset",
            "medium",
            "-c:a",
            "aac",
            "-b:a",
            "160k",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ]
    )

    run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            "7.0",
            "-i",
            str(out_mp4),
            "-frames:v",
            "1",
            "-c:v",
            "libwebp",
            "-quality",
            "88",
            str(out_poster),
        ]
    )
    print(f"[skill-video] Exported {out_mp4} and {out_poster}")


def build_loading_video() -> None:
    if not INTRO_VIDEO.exists():
        raise FileNotFoundError(f"Missing loading intro video: {INTRO_VIDEO}")
    OUT_MEDIA.mkdir(parents=True, exist_ok=True)
    out_mp4 = OUT_MEDIA / "loading-intro.mp4"
    out_poster = OUT_MEDIA / "loading-intro-poster.webp"

    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(INTRO_VIDEO),
            "-vf",
            "format=yuv420p",
            "-af",
            "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            "-preset",
            "medium",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ]
    )

    run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            "3.0",
            "-i",
            str(out_mp4),
            "-frames:v",
            "1",
            "-c:v",
            "libwebp",
            "-quality",
            "88",
            str(out_poster),
        ]
    )
    print(f"[loading-video] Exported {out_mp4} and {out_poster}")


def build_crow_sprites() -> None:
    if not CROW_SOURCE_IMAGE.exists():
        raise FileNotFoundError(f"Missing crow swarm source image: {CROW_SOURCE_IMAGE}")
    from collections import deque

    OUT_MEDIA.mkdir(parents=True, exist_ok=True)
    im = Image.open(CROW_SOURCE_IMAGE).convert("RGB")
    arr = np.array(im, dtype=np.float32)

    # High-res isolated foreground crow silhouettes in dark-scene-crows-outdoors.jpg (5376x3584)
    # Format: (out_name, (x0, y0, x1, y1), dark_cut, core_cut, max_width, flip_face_right)
    crops = [
        ("crow-1.webp", (2020, 0, 3440, 1280), 124.0, 108.0, 220, False),
        ("crow-2.webp", (4580, 760, 5320, 1420), 62.0, 48.0, 190, True),
        ("crow-3.webp", (750, 1830, 1810, 2370), 68.0, 56.0, 195, False),
        ("crow-4.webp", (3140, 2860, 3760, 3540), 46.0, 38.0, 170, True),
    ]

    for filename, (x0, y0, x1, y1), dark_cut, core_cut, max_w, flip_face_right in crops:
        sub = arr[y0:y1, x0:x1]
        lum = 0.299 * sub[:, :, 0] + 0.587 * sub[:, :, 1] + 0.114 * sub[:, :, 2]

        # Downscale moderately first for noise-free connected component & rain-streak suppression
        scale = min(1.0, (max_w * 2.0) / max(1, sub.shape[1]))
        nw = max(32, int(round(sub.shape[1] * scale)))
        nh = max(32, int(round(sub.shape[0] * scale)))
        lum_img = Image.fromarray(np.clip(lum, 0, 255).astype(np.uint8), mode="L").resize(
            (nw, nh), Image.Resampling.LANCZOS
        )
        # Close bright rain streaks safely inside larger feathered crops while preserving fine silhouettes
        filter_sz = 5 if filename == "crow-1.webp" else 3
        closed_lum = lum_img.filter(ImageFilter.MinFilter(filter_sz)).filter(ImageFilter.MaxFilter(filter_sz))
        lum_s = np.array(closed_lum, dtype=np.float32)

        soft_span = max(14.0, dark_cut * 0.4)
        raw_alpha = np.clip((dark_cut + soft_span * 0.3 - lum_s) / soft_span, 0.0, 1.0)

        # Keep only strict dark core connected component, severing blurry grey distant background crows
        fg_mask = lum_s < core_cut
        vis = np.zeros((nh, nw), dtype=bool)
        best_comp: list[tuple[int, int]] = []
        for sy in range(nh):
            for sx in range(nw):
                if fg_mask[sy, sx] and not vis[sy, sx]:
                    q: deque[tuple[int, int]] = deque([(sy, sx)])
                    vis[sy, sx] = True
                    pts: list[tuple[int, int]] = []
                    while q:
                        cy, cx = q.popleft()
                        pts.append((cy, cx))
                        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < nh and 0 <= nx < nw and fg_mask[ny, nx] and not vis[ny, nx]:
                                vis[ny, nx] = True
                                q.append((ny, nx))
                    if len(pts) > len(best_comp):
                        best_comp = pts

        keep_mask = np.zeros((nh, nw), dtype=np.float32)
        for py, px in best_comp:
            keep_mask[py, px] = 1.0
        dilated = (
            np.array(
                Image.fromarray((keep_mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)),
                dtype=np.float32,
            )
            / 255.0
        )
        fg_alpha = raw_alpha * dilated

        # Preserve subtle realistic backlit feather contrast inside charcoal crow core
        shade = np.clip((lum_s - 8.0) / max(1.0, dark_cut), 0.0, 1.0)
        core_r = 8.0 + shade * 18.0
        core_g = 8.0 + shade * 18.0
        core_b = 11.0 + shade * 22.0

        pad = 12
        ow, oh = nw + pad * 2, nh + pad * 2
        alpha_u8 = Image.fromarray(np.clip(fg_alpha * 255.0, 0, 255).astype(np.uint8), mode="L")
        halo_full = Image.new("L", (ow, oh), 0)
        halo_full.paste(alpha_u8, (pad, pad))
        halo_blur = np.array(halo_full.filter(ImageFilter.GaussianBlur(radius=4.0)), dtype=np.float32)
        halo_alpha = np.clip(halo_blur * 0.72, 0.0, 200.0)

        a_core = np.zeros((oh, ow), dtype=np.float32)
        a_core[pad:pad + nh, pad:pad + nw] = fg_alpha * 255.0
        w_core = a_core / 255.0
        w_halo = (halo_alpha / 255.0) * (1.0 - w_core)
        w_tot = np.clip(w_core + w_halo, 1e-5, 1.0)

        rc_full = np.zeros((oh, ow), dtype=np.float32)
        gc_full = np.zeros((oh, ow), dtype=np.float32)
        bc_full = np.zeros((oh, ow), dtype=np.float32)
        rc_full[pad:pad + nh, pad:pad + nw] = core_r
        gc_full[pad:pad + nh, pad:pad + nw] = core_g
        bc_full[pad:pad + nh, pad:pad + nw] = core_b

        out = np.zeros((oh, ow, 4), dtype=np.float32)
        out[:, :, 0] = (rc_full * w_core + 220.0 * w_halo) / w_tot
        out[:, :, 1] = (gc_full * w_core + 20.0 * w_halo) / w_tot
        out[:, :, 2] = (bc_full * w_core + 60.0 * w_halo) / w_tot
        out[:, :, 3] = np.clip((w_core + w_halo) * 255.0, 0.0, 255.0)

        sprite = Image.fromarray(out.astype(np.uint8), mode="RGBA")
        if not flip_face_right:
            sprite = sprite.transpose(Image.FLIP_LEFT_RIGHT)
        bbox = sprite.getbbox()
        if bbox:
            pad_box = (
                max(0, bbox[0] - 4),
                max(0, bbox[1] - 4),
                min(sprite.width, bbox[2] + 4),
                min(sprite.height, bbox[3] + 4),
            )
            sprite = sprite.crop(pad_box)
        if sprite.width > max_w:
            target_h = max(16, int(round(sprite.height * (max_w / sprite.width))))
            sprite = sprite.resize((max_w, target_h), Image.Resampling.LANCZOS)
        sprite.save(OUT_MEDIA / filename, "WEBP", quality=92, lossless=False)
    print(f"[crow-sprites] Extracted {len(crops)} storm crow sprites to {OUT_MEDIA}")


def build_favicons() -> None:
    crow_path = OUT_MEDIA / "crow-1.webp"
    if not crow_path.exists():
        build_crow_sprites()

    size = 256
    base = Image.new("RGBA", (size, size), (5, 5, 7, 255))

    # Radiant crimson Mangekyo dusk disc framing the crow silhouette for high contrast in light & dark tabs
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    draw.ellipse((24, 24, size - 24, size - 24), fill=(195, 18, 48, 235))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=14))
    base = Image.alpha_composite(base, glow)

    ring = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    rdraw = ImageDraw.Draw(ring)
    rdraw.ellipse((22, 22, size - 22, size - 22), outline=(220, 20, 60, 210), width=5)
    base = Image.alpha_composite(base, ring)

    crow = Image.open(crow_path).convert("RGBA")
    target_w = int(size * 0.78)
    target_h = max(16, int(round(crow.height * (target_w / crow.width))))
    if target_h > int(size * 0.74):
        target_h = int(size * 0.74)
        target_w = max(16, int(round(crow.width * (target_h / crow.height))))
    crow_resized = crow.resize((target_w, target_h), Image.Resampling.LANCZOS)
    px = (size - target_w) // 2
    py = (size - target_h) // 2
    base.paste(crow_resized, (px, py), crow_resized)

    base.resize((32, 32), Image.Resampling.LANCZOS).save(PUBLIC / "favicon-32.png", "PNG")
    base.resize((192, 192), Image.Resampling.LANCZOS).save(PUBLIC / "favicon-192.png", "PNG")
    base.resize((180, 180), Image.Resampling.LANCZOS).save(PUBLIC / "apple-touch-icon.png", "PNG")
    base.save(PUBLIC / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
    print(f"[favicon] Generated crow favicon.ico, favicon-32.png, favicon-192.png, apple-touch-icon.png in {PUBLIC}")


def build_site_backdrop() -> None:
    if not BACKDROP_IMAGE.exists():
        raise FileNotFoundError(f"Missing site backdrop image: {BACKDROP_IMAGE}")
    OUT_MEDIA.mkdir(parents=True, exist_ok=True)
    out_webp = OUT_MEDIA / "site-backdrop.webp"

    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(BACKDROP_IMAGE),
            "-vf",
            "delogo=x=2518:y=1346:w=112:h=112,scale=1920:1080:flags=lanczos",
            "-frames:v",
            "1",
            "-c:v",
            "libwebp",
            "-quality",
            "88",
            str(out_webp),
        ]
    )
    print(f"[backdrop] Exported {out_webp}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--skills-only", action="store_true")
    parser.add_argument("--intro-only", action="store_true")
    parser.add_argument("--backdrop-only", action="store_true")
    parser.add_argument("--hero-only", action="store_true")
    parser.add_argument("--crow-only", action="store_true")
    parser.add_argument("--favicon-only", action="store_true")
    args = parser.parse_args()

    if args.intro_only:
        build_loading_video()
        print("[done] Loading intro video export complete.")
        return

    if args.backdrop_only:
        build_site_backdrop()
        print("[done] Backdrop image export complete.")
        return

    if args.crow_only:
        build_crow_sprites()
        print("[done] Crow swarm sprites export complete.")
        return

    if args.favicon_only:
        build_favicons()
        print("[done] Crow favicon export complete.")
        return

    if args.hero_only:
        build_hero_assets()
        print("[done] Hero Konoha video & Senya audio export complete.")
        return

    if args.skills_only:
        build_skill_video()
        print("[done] Skills video export complete.")
        return

    copy_fonts()
    build_crow_sprites()
    build_favicons()
    build_site_backdrop()
    build_loading_video()
    build_skill_video()
    if not args.skills_only:
        process_certificates()
        build_hero_assets()
    print("[done] Asset pipeline complete.")


if __name__ == "__main__":
    main()
