"""Render the five-second edit locally using the approved v1 artwork."""
from itertools import pairwise
from pathlib import Path
import random
import subprocess

from PIL import ImageDraw
import render_art as art

OUT = art.ROOT / 'out/v2'
FRAMES = 300
FPS = 60
WIN = 187
G0, G1 = art.GX - 6, art.GX + 6
# A quick pass between 84 and 85 skips the zone. The return hits its center.
KNOTS = [(0, art.LEFT), (84, art.GX-9), (85, art.GX+9), (130, art.RIGHT),
         (184, art.GX+19), (186, art.GX+9), (187, art.GX), (188, art.GX-9),
         (190, art.GX-19), (300, art.LEFT)]


def pin(i):
    for (a, x), (b, y) in pairwise(KNOTS):
        if a <= i <= b:
            return x + round((y-x) * (i-a) / (b-a))
    raise ValueError(i)


def schedule():
    rng = random.Random(187)
    choices = [key for key in art.reasons if key not in ('early', 'late')]
    counts = dict.fromkeys(choices, 0)
    result = []

    def segment(frames, cards, first=False):
        doubles = frames - cards
        holds = [2]*doubles + [1]*(cards-doubles-int(first))
        rng.shuffle(holds)
        if first:
            holds.insert(0, 1)
        for duration in holds:
            prev = result[-1] if result else None
            candidates = [k for k in choices if prev is None or
                          art.reasons[k][1] != art.reasons[prev][1]]
            if len(result)+duration == FRAMES:
                candidates = [k for k in candidates if art.reasons[k][1] != art.reasons[result[0]][1]]
            if len(result)+duration == WIN-1:
                candidates = [k for k in candidates if art.reasons[k][1] != art.reasons['early'][1]]
            key = min(candidates, key=lambda k: (counts[k], rng.random())) if result else 'spam'
            result.extend([key]*duration)
            counts[key] += 1

    segment(186, 112, first=True)
    result.extend(['early', 'win', 'late'])
    segment(111, 66)
    assert len(result) == FRAMES
    return tuple(result)


STATES = schedule()
BASE = art.BASE.copy()
# Repaint only the old stripe and its border, including the underlying meter ticks.
draw = ImageDraw.Draw(BASE)
draw.rectangle((art.G0-2,430,art.G1+2,472), fill=art.YEL)
for tick in range(110,812,25):
    if art.G0-2 <= tick <= art.G1+2:
        draw.line((tick,464,tick,471), fill='#c49134',width=2)
draw.rectangle((G0-2,430,G1+2,472),fill=art.INK)
draw.rectangle((G0,430,G1,472),fill='#18bd67')
# V1's arrow is opaque below y=479 and has a thin stem over the meter.
# Draw the same geometry at the new per-frame coordinates.
def render_frame(i):
    im = BASE.copy()
    d = ImageDraw.Draw(im)
    key = STATES[i]
    x = pin(i)
    d.line((x,432,x,469),fill=art.INK,width=4)
    arrow = [(x,461),(x+16,480),(x+9,480),(x+9,500),(x-9,500),(x-9,480),(x-16,480)]
    art.poly(d,[(a+2,b+3) for a,b in arrow],art.INK,None)
    art.poly(d,arrow,'#ffffff',art.INK,4)
    im.paste(art.facepanel(i,key),(84,697))
    chat_index = ((i+3)*24//FRAMES) % len(art.chat_words)
    art.chat(im,45+6*chat_index)
    art.card(im,i,key)
    # Ping-pong the small player scrubber too, so its fill wraps with the meter.
    art.progress(d,round((x-art.LEFT)*209/(art.RIGHT-art.LEFT)))
    if key == 'win':
        art.stamp(im,91,704,'BEST CLIP',art.GR,4,29)
        d.ellipse((309,711,351,753),fill=art.INK,outline=art.GR,width=3)
        d.line([(317,732),(325,741),(343,721)],fill=art.GR,width=5,joint='curve')
    return im


def main():
    OUT.mkdir(exist_ok=True,parents=True)
    args = ['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
            '-s','1080x1920','-r','60','-i','pipe:0','-i',str(OUT/'arcade.wav'),
            '-i',str(art.ROOT/'out/final.mp4'),'-map','0:v','-map','1:a','-map_metadata','2',
            '-c:v','libx264','-preset','fast','-crf','18','-threads:v','6','-pix_fmt','yuv420p',
            '-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',str(OUT/'final.mp4')]
    with subprocess.Popen(args,stdin=subprocess.PIPE) as encoder:
        for i in range(FRAMES):
            im = render_frame(i)
            if i == WIN:
                im.save(OUT/'win-frame.png')
            encoder.stdin.write(im.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Video encoding failed')


if __name__ == '__main__':
    main()
