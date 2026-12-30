# -*- coding: utf-8 -*-
"""Final-render QA for Case 04 (run after downloading the GitHub Actions artifact)."""
from pathlib import Path
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageStat

ep = Path(r"D:\animated-videos\projects\rule13itt\episodes\case-04-canteen-tab")
ff = r"D:\animated-videos\ffmpeg\bin\ffmpeg.exe"
fp = r"D:\animated-videos\ffmpeg\bin\ffprobe.exe"
mp4 = ep / "renders" / "case-04-canteen-tab.mp4"
if len(sys.argv) > 1:
    mp4 = Path(sys.argv[1])

mids = [l.split() for l in (ep / "tools" / "_mids.txt").read_text(encoding="utf-8").splitlines()]
times = [0.0] + [float(m) for _, m in mids]
out = ep / "review" / "final"
out.mkdir(parents=True, exist_ok=True)
res = []
for t in times:
    p = out / f"t{t:06.2f}.jpg"
    subprocess.run([ff, "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(mp4), "-frames:v", "1", "-q:v", "3", str(p)], check=True)
    im = Image.open(p).convert("RGB")
    lu = ImageStat.Stat(im.convert("L")).mean[0]
    res.append((t, im, lu))
print("LUMA " + " ".join(f"{t:.2f}:{lu:.0f}" for t, im, lu in res))


def white_rows(im):
    a = np.asarray(im.convert("RGB")).astype(int)
    m = (a.min(2) > 235)  # near-white
    rows = m[:, 240:840].sum(1)  # central band where captions live
    return rows


def band(rows, lo, hi):
    return int(rows[lo:hi].sum())


cnt_low, cnt_mid = 0, 0
for t, im, lu in res:
    r = white_rows(im)
    low = band(r, 1380, 1700)
    mid = band(r, 1050, 1360)
    if low > 1500:
        cnt_low += 1
    if mid > 6000:
        cnt_mid += 1
print(f"frames with big white glyph mass at y 1380-1700 (caption band): {cnt_low}/{len(res)}; at y 1050-1360: {cnt_mid}/{len(res)}")

tw, th = 288, 512
cols = 5
for s in range(0, (len(res) + 19) // 20):
    part = res[s * 20:(s + 1) * 20]
    sh = Image.new("RGB", (tw * cols, th * ((len(part) + cols - 1) // cols)), (10, 10, 10))
    d = ImageDraw.Draw(sh)
    for j, (t, im, lu) in enumerate(part):
        x = (j % cols) * tw
        y = (j // cols) * th
        sh.paste(im.resize((tw, th)), (x, y))
        d.rectangle([x + 2, y + 2, x + 118, y + 20], fill=(0, 0, 0))
        d.text((x + 5, y + 4), f"{'OPEN' if t == 0 else mids[s * 20 + j - 1][0]} {t:.2f} L{lu:.0f}", fill=(255, 255, 255))
    sh.save(ep / "review" / f"final-sheet{s + 1}.jpg", quality=86)
print("sheets written")

subprocess.run([fp, "-v", "error", "-show_entries", "format=duration,size,bit_rate", "-show_entries",
                "stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate,channels,nb_frames", "-of", "default=nw=1", str(mp4)])
