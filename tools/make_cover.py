"""Rule 13 Town - Case 02 cover builder ("DON'T CARRY HER").

  python make_cover.py

Source: review/_qa/cov/t132.30.jpg (clean full-res frame of S70: Tess crying, arm reaching,
Wren on her own feet at the open front door, amber smoke, "2" plaque). Captions are cropped
out of both the landscape square and the vertical reframe.
Outputs: cover.png (1280x720), cover-vertical.png (1080x1920), renders/ copies,
and review/_qa QA slices.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

EP = Path(__file__).resolve().parent.parent
SRC = EP / "review" / "_qa" / "cov" / "t132.30.jpg"
FONTS = EP / "fonts"
BLACK = FONTS / "Inter-Black.otf"
XBOLD = FONTS / "Inter-ExtraBold.otf"

BG = (11, 13, 18)
NAVY_TOP = (26, 18, 20)
NAVY_BOT = (8, 7, 10)
BONE = (243, 234, 216)
RED = (232, 62, 46)
AMBER = (255, 181, 71)
INK = (22, 12, 10)


def fnt(path, size):
    return ImageFont.truetype(str(path), size)


def tracked(d, x, y, text, f, fill, tracking=0.0, anchor="l", stroke=0, stroke_fill=None):
    w = sum(f.getlength(c) for c in text) + tracking * max(0, len(text) - 1)
    if anchor == "c":
        x -= w / 2
    elif anchor == "r":
        x -= w
    for c in text:
        d.text((x, y), c, font=f, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
        x += f.getlength(c) + tracking
    return w


def t_width(text, f, tracking=0.0):
    return sum(f.getlength(c) for c in text) + tracking * max(0, len(text) - 1)


def radial(size, centre, radius, colour, strength=1.0, power=2.0):
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dd = np.sqrt((xx - centre[0]) ** 2 + (yy - centre[1]) ** 2) / float(radius)
    a = np.clip(1.0 - dd, 0, 1) ** power * 255.0 * strength
    lay = np.zeros((h, w, 4), dtype=np.uint8)
    lay[..., 0], lay[..., 1], lay[..., 2] = colour
    lay[..., 3] = a.astype(np.uint8)
    return Image.fromarray(lay, "RGBA")


def vgrad(size, top, bot):
    w, h = size
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    arr = np.array(top, dtype=np.float32) * (1 - t) + np.array(bot, dtype=np.float32) * t
    return Image.fromarray(np.repeat(arr, w, axis=1).astype(np.uint8), "RGB")


def grain(img, amount=5, seed=13):
    rng = np.random.default_rng(seed)
    a = np.asarray(img).astype(np.int16)
    n = rng.integers(-amount, amount + 1, size=a.shape[:2], dtype=np.int16)[..., None]
    return Image.fromarray(np.clip(a + n, 0, 255).astype(np.uint8), "RGB")


def vignette(img, strength=0.5):
    w, h = img.size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dd = np.sqrt(((xx - w / 2) / (w * 0.62)) ** 2 + ((yy - h / 2) / (h * 0.62)) ** 2)
    m = np.clip(1.0 - strength * np.clip(dd - 0.4, 0, None) ** 1.4, 0.3, 1.0)[..., None]
    return Image.fromarray((np.asarray(img).astype(np.float32) * m).astype(np.uint8), "RGB")


def case_plaque(img, cx, cy, text="CASE 02", num="02", w=250, h=86):
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2
    r = 10
    d.rounded_rectangle((x0 + 4, y0 + 6, x1 + 4, y1 + 6), radius=r, fill=(0, 0, 0, 150))
    d.rounded_rectangle((x0 - 5, y0 - 5, x1 + 5, y1 + 5), radius=r + 5, fill=AMBER)
    d.rounded_rectangle((x0, y0, x1, y1), radius=r, fill=BONE)
    d.rounded_rectangle((x0 + 5, y0 + 5, x1 - 5, y1 - 5), radius=r - 3, outline=(205, 190, 160), width=2)
    for sx, sy in ((x0 + 16, y0 + 16), (x1 - 16, y0 + 16), (x0 + 16, y1 - 16), (x1 - 16, y1 - 16)):
        d.ellipse((sx - 5, sy - 5, sx + 5, sy + 5), fill=(150, 116, 64))
        d.ellipse((sx - 2, sy - 2, sx + 2, sy + 2), fill=(84, 62, 32))
    f_lab = fnt(BLACK, 15)
    f_num = fnt(BLACK, 40)
    tracked(d, cx - 46, y0 + 9, "CASE", f_lab, RED, tracking=5, anchor="c")
    d.text((cx - 46, y0 + 25), num, font=f_num, fill=BG, anchor="ma")
    d.line((cx - 14, y0 + 14, cx - 14, y1 - 14), fill=(196, 180, 150), width=3)
    tracked(d, cx + 44, y0 + 14, "RULE FILE", fnt(XBOLD, 15), (60, 46, 30), tracking=2, anchor="c")
    d.text((cx + 44, y0 + 54), "THE RULE FILES", font=fnt(XBOLD, 12), fill=(92, 70, 44), anchor="mm")
    return img


def big_title(img, cx, y, lines, max_w, start_size=170, tracking=0, align="c", x_left=0, stroke=11, lead=0.86):
    """Fit the widest line inside max_w; all lines share one size. Returns (bottom y, size)."""
    s = start_size
    while s > 40:
        f = fnt(BLACK, s)
        if max(t_width(l, f, tracking) for l, _ in lines) <= max_w:
            break
        s -= 2
    f = fnt(BLACK, s)
    d = ImageDraw.Draw(img)
    y0 = y
    for text, col in lines:
        w = t_width(text, f, tracking)
        x = (cx - w / 2) if align == "c" else x_left
        tracked(d, x + 5, y0 + 7, text, f, (0, 0, 0), tracking, stroke=stroke + 2, stroke_fill=(7, 7, 10))
        tracked(d, x, y0, text, f, col, tracking, stroke=stroke, stroke_fill=INK)
        y0 += int(s * lead)
    return y0, s


def make_landscape():
    W, H = 1280, 720
    img = vgrad((W, H), NAVY_TOP, NAVY_BOT).convert("RGBA")
    img = Image.alpha_composite(img, radial((W, H), (980, 560), 520, AMBER, 0.15))
    img = Image.alpha_composite(img, radial((W, H), (1200, 40), 420, RED, 0.16))
    src = Image.open(SRC).convert("RGB")
    # square crop rows 130..1210 (plaque, Wren, Tess's face and reaching arm; no caption)
    crop = src.crop((0, 130, 1080, 1210)).resize((720, 720), Image.LANCZOS)
    crop = crop.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    m = np.ones((720, 720), dtype=np.float32)
    ramp = np.clip(np.linspace(0, 1, 170), 0, 1)[None, :] ** 1.2
    m[:, :170] = ramp
    mask = Image.fromarray((m * 255).astype(np.uint8), "L")
    img.paste(crop, (560, 0), mask)
    fade = np.zeros((H, 320, 4), dtype=np.uint8)
    a = (np.clip(np.linspace(1.0, 0.0, 320), 0, 1) ** 1.6 * 240).astype(np.uint8)
    fade[..., 0], fade[..., 1], fade[..., 2] = NAVY_TOP
    fade[..., 3] = a[None, :]
    img.alpha_composite(Image.fromarray(fade, "RGBA"), (560, 0))

    d = ImageDraw.Draw(img)
    tracked(d, 56, 44, "RULE 13 TOWN", fnt(BLACK, 34), BONE, tracking=6)
    d.rounded_rectangle((56, 94, 236, 100), radius=3, fill=RED)
    bottom, sz = big_title(img, 0, 186, [("DON'T", RED), ("CARRY", BONE), ("HER", BONE)],
                           max_w=486, start_size=150, tracking=0, align="l", x_left=50, lead=0.83)
    d = ImageDraw.Draw(img)
    tracked(d, 58, bottom + 22, "ANYTHING CARRIED OUT IS GONE FOR GOOD", fnt(XBOLD, 20), AMBER, tracking=1)
    case_plaque(img, 56 + 125, 650 - 34, num="02", w=250, h=80)
    out = grain(vignette(img.convert("RGB"), 0.42), 4)
    return out


def make_vertical():
    W, H = 1080, 1920
    src = Image.open(SRC).convert("RGB")
    # crop rows 0..1440 (above the burned caption) and the centre 810 px wide -> 1080x1920
    crop = src.crop((135, 0, 945, 1440)).resize((W, H), Image.LANCZOS)
    crop = crop.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    img = crop.convert("RGBA")
    top = np.zeros((H, W, 4), dtype=np.uint8)
    ys = np.arange(H)
    a_top = np.clip(1 - ys / 640.0, 0, 1) ** 1.25
    a_bot = np.clip((ys - 1560) / 360.0, 0, 1) ** 1.3
    a = np.maximum(a_top, a_bot) * 0.86
    top[..., 0], top[..., 1], top[..., 2] = 8, 7, 12
    top[..., 3] = (a * 255).astype(np.uint8)[:, None]
    img = Image.alpha_composite(img, Image.fromarray(top, "RGBA"))
    bottom, sz = big_title(img, 56, 64, [("DON'T", RED), ("CARRY", BONE), ("HER", BONE)],
                           max_w=960, start_size=190, tracking=1, align="l", x_left=56, stroke=12, lead=0.86)
    d = ImageDraw.Draw(img)
    tracked(d, 60, bottom + 24, "ANYTHING CARRIED OUT IS GONE FOR GOOD", fnt(XBOLD, 27), AMBER, tracking=2)
    tracked(d, 56, 1778, "RULE 13 TOWN", fnt(BLACK, 42), BONE, tracking=7, stroke=0)
    d.rounded_rectangle((58, 1838, 268, 1845), radius=3, fill=RED)
    tracked(d, 58, 1858, "THE RULE FILES", fnt(XBOLD, 24), AMBER, tracking=3)
    case_plaque(img, W - 56 - 125, 1810, num="02", w=250, h=84)
    out = grain(vignette(img.convert("RGB"), 0.35), 4)
    return out


if __name__ == "__main__":
    land = make_landscape()
    land.save(EP / "cover.png", "PNG", optimize=True)
    (EP / "renders").mkdir(exist_ok=True)
    land.save(EP / "renders" / "cover.png", "PNG", optimize=True)
    vert = make_vertical()
    vert.save(EP / "cover-vertical.png", "PNG", optimize=True)
    vert.save(EP / "renders" / "cover-vertical.png", "PNG", optimize=True)
    qa = EP / "review" / "_qa"
    qa.mkdir(parents=True, exist_ok=True)
    land.resize((120, 68), Image.LANCZOS).save(qa / "_qa-cover-120.png")
    land.resize((320, 180), Image.LANCZOS).save(qa / "_qa-cover-320.jpg", quality=92)
    vert.resize((270, 480), Image.LANCZOS).save(qa / "_qa-cover-v-270.jpg", quality=92)
    print("cover", land.size, (EP / "cover.png").stat().st_size)
    print("vertical", vert.size, (EP / "cover-vertical.png").stat().st_size)
