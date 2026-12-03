#!/usr/bin/env python3
"""
Extract 12 beat stills directly from final.mp4, build final contact-sheet.png,
generate shots.json for short_qa.py, and run short_qa.py if present.
Usage: python3 scripts/run_final_qa.py [path/to/short_qa.py]
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FINAL_MP4 = os.path.join(PROJECT_ROOT, "final.mp4")
WORDS_PATH = os.path.join(PROJECT_ROOT, "words.json")
QA_DIR = os.path.join(PROJECT_ROOT, "qa")
os.makedirs(QA_DIR, exist_ok=True)

data = json.load(open(WORDS_PATH, encoding="utf-8"))
fps = data["fps"]

planned = []
shots = []
for idx, b in enumerate(data["beats"], 1):
    shots.append({"id": idx, "a": b["startFrame"], "b": b["endFrame"]})
    if b.get("stamp"):
        tf = b["stamp"]["triggerFrame"]
        planned.append([tf, tf + 8])
shots_json = os.path.join(QA_DIR, "shots.json")
json.dump({"shots": shots, "planned": planned}, open(shots_json, "w"), indent=2)

frames_dir = os.path.join(QA_DIR, "beat_frames")
os.makedirs(frames_dir, exist_ok=True)
extracted = []
for b in data["beats"]:
    beat_words = [w for w in data["words"] if w["beatId"] == b["id"]]
    f = round(b["startFrame"] + (b["endFrame"] - b["startFrame"]) * 0.58)
    if b.get("stamp"):
        target = b["stamp"]["triggerFrame"] + 10
        hit = next((w for w in beat_words if w["startFrame"] <= target < w["endFrame"]), None) or (beat_words[-1] if beat_words else None)
        f = min(b["endFrame"] - 4, max(b["stamp"]["triggerFrame"] + 8, round((hit["startFrame"] + hit["endFrame"]) / 2))) if hit else target
    elif beat_words:
        mid_w = beat_words[int(len(beat_words) * 0.55)]
        f = round((mid_w["startFrame"] + mid_w["endFrame"]) / 2)
    t_sec = f / fps
    out_png = os.path.join(frames_dir, f"{b['id']}_f{f:04d}.png")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-ss", f"{t_sec:.4f}", "-i", FINAL_MP4, "-frames:v", "1", out_png],
        check=True,
    )
    extracted.append((b["id"], f, out_png))

cols, rows = 4, 3
cw, ch, pad = 360, 640, 14
sheet = Image.new("RGB", (cols * cw + (cols + 1) * pad, rows * ch + (rows + 1) * pad), (16, 20, 28))
draw = ImageDraw.Draw(sheet)
for idx, (bid, f, fp) in enumerate(extracted[:12]):
    r, c = divmod(idx, cols)
    im = Image.open(fp).convert("RGB").resize((cw, ch), Image.LANCZOS)
    x = pad + c * (cw + pad)
    y = pad + r * (ch + pad)
    sheet.paste(im, (x, y))
    draw.rectangle([x + 6, y + 6, x + 152, y + 34], fill=(0, 0, 0))
    draw.text((x + 12, y + 12), f"{bid}_f{f:04d}", fill=(255, 225, 77))

cs_path = os.path.join(PROJECT_ROOT, "contact-sheet.png")
sheet.save(cs_path)
print(f"Wrote {cs_path} ({sheet.size}) from final.mp4")

qa_script = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(
    os.path.join(PROJECT_ROOT, "../../references/third-party/claude-animated-shorts/templates/scripts/short_qa.py")
)
if os.path.exists(qa_script):
    res = subprocess.run([sys.executable, qa_script, FINAL_MP4, QA_DIR, shots_json], text=True)
    sys.exit(res.returncode)
else:
    print(f"Note: short_qa.py not found at {qa_script}; pass path as argv[1] to run full frame QA.")
