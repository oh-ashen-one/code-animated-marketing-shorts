#!/usr/bin/env python3
"""
Procedural Lo-Fi Music Bed + Word-Synced UI/Stamp SFX + -14 LUFS Final Mix Builder.
- Word-synced SFX cues pulled directly from words.json
- Separate crisp band-passed brush hats (4.5-9.5 kHz) alongside 2.6 kHz lowpassed Rhodes chords
- Cosine intro/outro fades + 8ms cosine SFX envelopes
- Two-pass ffmpeg loudnorm to -14.0 LUFS, TP <= -1.0 dBTP
"""
import json
import os
import re
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
WORDS_PATH = os.path.join(PROJECT_ROOT, "words.json")
AUDIO_DIR = os.path.join(PROJECT_ROOT, "audio")
SR = 48000


def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{r.stdout}")
    return r.stdout


def cosine_window(n: int, fade_ms: float = 8.0) -> np.ndarray:
    w = np.ones(n, dtype=np.float32)
    fn = min(int(fade_ms * SR / 1000.0), n // 2)
    if fn > 1:
        ramp = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fn, dtype=np.float32)))
        w[:fn] *= ramp
        w[-fn:] *= ramp[::-1]
    return w


def lowpass(sig: np.ndarray, cutoff_hz: float, order: int = 4) -> np.ndarray:
    sos = butter(order, cutoff_hz / (0.5 * SR), btype="low", output="sos")
    return sosfiltfilt(sos, sig).astype(np.float32)


def highpass(sig: np.ndarray, cutoff_hz: float, order: int = 2) -> np.ndarray:
    sos = butter(order, cutoff_hz / (0.5 * SR), btype="high", output="sos")
    return sosfiltfilt(sos, sig).astype(np.float32)


def bandpass(sig: np.ndarray, lo_hz: float, hi_hz: float, order: int = 3) -> np.ndarray:
    sos = butter(order, [lo_hz / (0.5 * SR), hi_hz / (0.5 * SR)], btype="bandpass", output="sos")
    return sosfiltfilt(sos, sig).astype(np.float32)


def synth_lofi_bed(duration_sec: float) -> np.ndarray:
    rng = np.random.default_rng(20261120)
    n_total = int(round(duration_sec * SR))
    piano_l = np.zeros(n_total, dtype=np.float32)
    piano_r = np.zeros(n_total, dtype=np.float32)
    hats = np.zeros(n_total, dtype=np.float32)

    bpm = 78.0
    beat_s = 60.0 / bpm
    bar_s = beat_s * 4.0

    chords = [
        [174.61, 220.00, 261.63, 329.63, 392.00],  # Fmaj9
        [164.81, 196.00, 246.94, 293.66, 392.00],  # Em7
        [146.83, 220.00, 261.63, 329.63, 349.23],  # Dm9
        [130.81, 196.00, 246.94, 293.66, 329.63],  # Cmaj9
    ]
    basses = [87.31, 82.41, 73.42, 65.41]

    n_bars = int(np.ceil(duration_sec / bar_s)) + 1
    for bar in range(n_bars):
        t0 = bar * bar_s
        ch = chords[bar % len(chords)]
        bass_f = basses[bar % len(basses)]

        dur = min(bar_s * 1.08, duration_sec - t0)
        if dur <= 0.05:
            break
        ns = int(round(dur * SR))
        t = np.arange(ns, dtype=np.float32) / SR
        env = (1.0 - np.exp(-t / 0.025)) * np.exp(-t / 2.2) * cosine_window(ns, 12.0)

        chord_l = np.zeros(ns, dtype=np.float32)
        chord_r = np.zeros(ns, dtype=np.float32)
        for j, freq in enumerate(ch):
            det = 1.0 + (j - 2) * 0.0012
            phase = 2.0 * np.pi * freq * det * t
            tine = np.sin(phase) + 0.16 * np.sin(2.0 * phase) * np.exp(-t / 0.5)
            pan = 0.38 + 0.24 * (j / max(1, len(ch) - 1))
            chord_l += tine * env * (1.0 - pan)
            chord_r += tine * env * pan

        b_env = (1.0 - np.exp(-t / 0.02)) * np.exp(-t / 1.8) * cosine_window(ns, 10.0)
        bass = (np.sin(2.0 * np.pi * bass_f * t) + 0.22 * np.sin(4.0 * np.pi * bass_f * t)) * b_env * 0.40

        kicks = np.zeros(ns, dtype=np.float32)
        hat_bar = np.zeros(ns, dtype=np.float32)
        for b_idx in range(4):
            bt = int(round(b_idx * beat_s * SR))
            if bt >= ns:
                break
            if b_idx in (0, 2):
                kl = min(int(0.14 * SR), ns - bt)
                kt = np.arange(kl, dtype=np.float32) / SR
                f_sweep = 92.0 * np.exp(-kt / 0.032) + 42.0
                kick = np.sin(2.0 * np.pi * np.cumsum(f_sweep) / SR) * np.exp(-kt / 0.045) * cosine_window(kl, 5.0)
                kicks[bt:bt + kl] += kick * 0.24
            else:
                hl = min(int(0.08 * SR), ns - bt)
                ht = np.arange(hl, dtype=np.float32) / SR
                noise = rng.standard_normal(hl).astype(np.float32)
                hat_bar[bt:bt + hl] += noise * np.exp(-ht / 0.020) * cosine_window(hl, 5.0) * 0.055

        p0 = int(round(t0 * SR))
        p1 = min(n_total, p0 + ns)
        seg_n = p1 - p0
        piano_l[p0:p1] += chord_l[:seg_n] * 0.24 + bass[:seg_n] + kicks[:seg_n]
        piano_r[p0:p1] += chord_r[:seg_n] * 0.24 + bass[:seg_n] + kicks[:seg_n]
        hats[p0:p1] += hat_bar[:seg_n]

    piano_l = lowpass(highpass(piano_l, 35.0), 2600.0)
    piano_r = lowpass(highpass(piano_r, 35.0), 2600.0)
    hats = bandpass(hats, 4500.0, 9500.0)

    left = piano_l + hats * 0.65
    right = piano_r + hats * 0.65

    fi = int(0.30 * SR)
    fo = int(0.85 * SR)
    in_c = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fi, dtype=np.float32)))
    out_c = 0.5 * (1.0 + np.cos(np.linspace(0, np.pi, fo, dtype=np.float32)))
    left[:fi] *= in_c
    right[:fi] *= in_c
    left[-fo:] *= out_c
    right[-fo:] *= out_c

    stereo = np.stack([left, right], axis=-1)
    peak = float(np.max(np.abs(stereo)))
    if peak > 0:
        stereo *= (0.45 / peak)
    return stereo


def sfx_pop(freq_start=360.0, freq_end=680.0, dur=0.085, amp=0.28):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = freq_start + (freq_end - freq_start) * (1.0 - np.exp(-t / 0.018))
    sig = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.028) * cosine_window(n, 8.0)
    sig -= np.mean(sig)
    return (sig * amp).astype(np.float32)


def sfx_whoosh(dur=0.19, amp=0.14, seed=1):
    rng = np.random.default_rng(seed)
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    noise = lowpass(highpass(rng.standard_normal(n).astype(np.float32), 260.0), 1700.0)
    env = (np.sin(np.pi * t / dur) ** 1.6) * cosine_window(n, 10.0)
    sig = noise * env
    sig -= np.mean(sig)
    return (sig * amp).astype(np.float32)


def sfx_stamp(kind="fact_check"):
    dur = 0.28
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f_sub = 130.0 * np.exp(-t / 0.042) + 46.0
    thud = np.sin(2.0 * np.pi * np.cumsum(f_sub) / SR) * np.exp(-t / 0.085) * 0.50
    rng = np.random.default_rng(77)
    snap = lowpass(highpass(rng.standard_normal(n).astype(np.float32), 550.0), 2600.0) * np.exp(-t / 0.022) * 0.22
    tone = np.zeros(n, dtype=np.float32)
    if kind == "true":
        tone = (np.sin(2 * np.pi * 523.25 * t) + 0.65 * np.sin(2 * np.pi * 659.25 * t)) * np.exp(-t / 0.14) * 0.16
    elif kind == "misleading":
        tone = (np.sin(2 * np.pi * 246.94 * t) + 0.55 * np.sin(2 * np.pi * 220.0 * t)) * np.exp(-t / 0.13) * 0.16
    sig = (thud + snap + tone) * cosine_window(n, 8.0)
    sig -= np.mean(sig)
    return (sig * 0.68).astype(np.float32)


def sfx_snip():
    dur = 0.10
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(19)
    n1 = bandpass(rng.standard_normal(n).astype(np.float32), 1800.0, 4800.0)
    ring = np.sin(2 * np.pi * 2400.0 * t) * 0.20 + np.sin(2 * np.pi * 3600.0 * t) * 0.10
    sig = (n1 * 0.22 + ring) * np.exp(-t / 0.024) * cosine_window(n, 8.0)
    sig -= np.mean(sig)
    return (sig * 0.44).astype(np.float32)


def sfx_chime(freq=523.25, dur=0.75, amp=0.20):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    sig = (np.sin(2 * np.pi * freq * t) + 0.42 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t / 0.26)
    sig *= cosine_window(n, 10.0)
    sig -= np.mean(sig)
    return (sig * amp).astype(np.float32)


def place(buf: np.ndarray, clip: np.ndarray, time_sec: float):
    i0 = int(round(time_sec * SR))
    if i0 < 0 or i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + len(clip))
    buf[i0:i1] += clip[:i1 - i0]


def find_word_sec(words: list, beat_id: str, target: str, fallback: float) -> float:
    t = target.lower()
    for w in words:
        if w["beatId"] == beat_id and re.sub(r"[^a-z0-9]", "", w["text"].lower()) == t:
            return w["startMs"] / 1000.0
    return fallback


def main():
    meta = json.load(open(WORDS_PATH, encoding="utf-8"))
    beats = meta["beats"]
    words = meta["words"]

    voice_wav = os.path.join(AUDIO_DIR, "voice.wav")
    voice, sr_v = sf.read(voice_wav, dtype="float32")
    assert sr_v == SR
    n_total = len(voice)

    bed = synth_lofi_bed(n_total / SR)[:n_total]
    sf.write(os.path.join(AUDIO_DIR, "lofi_bed.wav"), bed, SR, subtype="PCM_16")

    sfx_mono = np.zeros(n_total, dtype=np.float32)
    for idx, b in enumerate(beats):
        bid = b["id"]
        t_start = b["startSec"]
        if idx > 0 and idx + 1 < len(beats):
            place(sfx_mono, sfx_whoosh(0.18, 0.12, seed=idx + 10), max(0.0, t_start - 0.03))
            place(sfx_mono, sfx_pop(360 + idx * 12, 620 + idx * 12, 0.08, 0.20), t_start + 0.01)
        if b.get("stamp"):
            place(sfx_mono, sfx_stamp(b["stamp"]["kind"]), b["stamp"]["triggerSec"])
        if idx + 1 == len(beats):
            place(sfx_mono, sfx_chime(523.25, 0.85, 0.20), t_start + 0.05)

    sfx_mono = lowpass(sfx_mono, 12000.0) * cosine_window(n_total, 10.0)
    sfx_stereo = np.stack([sfx_mono, sfx_mono], axis=-1)
    sf.write(os.path.join(AUDIO_DIR, "sfx_track.wav"), sfx_stereo, SR, subtype="PCM_16")

    voice_mono = voice.mean(axis=1)
    win_n = int(0.18 * SR)
    env = np.sqrt(np.convolve(voice_mono ** 2, np.ones(win_n, dtype=np.float32) / win_n, mode="same") + 1e-10)
    speech_amt = np.clip((env - 0.008) / 0.045, 0.0, 1.0)
    k2 = np.ones(int(0.28 * SR), dtype=np.float32) / int(0.28 * SR)
    speech_smooth = np.convolve(speech_amt, k2, mode="same")
    bed_gain = (0.36 - 0.22 * speech_smooth).astype(np.float32)[:, None]

    voice_smooth = np.stack([lowpass(voice[:, 0], 15000.0), lowpass(voice[:, 1], 15000.0)], axis=-1)
    raw_mix = voice_smooth * 0.85 + bed * bed_gain + sfx_stereo * 0.50
    mx = float(np.max(np.abs(raw_mix)))
    if mx > 0.94:
        raw_mix = raw_mix * (0.94 / mx)

    pre_wav = os.path.join(AUDIO_DIR, "mix_pre.wav")
    sf.write(pre_wav, raw_mix, SR, subtype="PCM_16")

    p1 = run([
        "ffmpeg", "-y", "-i", pre_wav,
        "-af", "loudnorm=I=-14:TP=-1.0:LRA=8:print_format=json",
        "-f", "null", "-"
    ])
    stats = json.loads(p1[p1.rfind("{"):p1.rfind("}") + 1])

    mix_wav = os.path.join(AUDIO_DIR, "mix.wav")
    run([
        "ffmpeg", "-y", "-v", "error", "-i", pre_wav,
        "-af", (
            f"loudnorm=I=-14:TP=-1.0:LRA=8:linear=true:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}"
        ),
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", mix_wav
    ])
    os.remove(pre_wav)

    eb = run(["ffmpeg", "-i", mix_wav, "-af", "ebur128=peak=true", "-f", "null", "-"])
    tail = eb[eb.rfind("Summary:"):]
    summary = " | ".join(l.strip() for l in tail.splitlines() if l.strip().startswith(("I:", "LRA:", "Peak:")))
    print(f"EBUR128: {summary}")


if __name__ == "__main__":
    main()
