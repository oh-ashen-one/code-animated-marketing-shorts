#!/usr/bin/env python3
"""
Voiceover & Word-Exact Timestamp Builder for Clipfarm Faceless Shorts.
- Uses edge-tts (en-US-AndrewMultilingualNeural) exact WordBoundary timestamps
- RMS-normalizes every beat line before stitching so loudness is consistent across beats
- Verifies & calibrates per-beat constant acoustic offset with local faster-whisper (small.en)
  WITHOUT introducing noisy 60ms Whisper micro-flashes
- Guarantees strict monotonicity and zero frame overlaps (prev.endFrame <= next.startFrame)
- Emits audio/voice.wav, words.json, and smart comma-aware 1-2 word captions.srt
"""
import asyncio
import hashlib
import json
import os
import re
import subprocess
import numpy as np
import soundfile as sf
import edge_tts

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BEATS_PATH = os.path.join(PROJECT_ROOT, "beats.json")
AUDIO_DIR = os.path.join(PROJECT_ROOT, "audio")
LINES_DIR = os.path.join(AUDIO_DIR, "lines")
os.makedirs(LINES_DIR, exist_ok=True)

SR = 48000


def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{r.stdout}")
    return r.stdout


async def synth_line(text: str, voice: str, rate: str, mp3_path: str):
    key = hashlib.sha1(f"{voice}|{rate}|{text}".encode()).hexdigest()[:10]
    cache_mp3 = mp3_path.replace(".mp3", f"-{key}.mp3")
    cache_json = cache_mp3 + ".words.json"
    if os.path.exists(cache_mp3) and os.path.exists(cache_json):
        words = json.load(open(cache_json, encoding="utf-8"))
        if os.path.getsize(cache_mp3) > 1000 and words:
            return cache_mp3, words

    last_err = None
    for attempt in range(5):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate=rate, boundary="WordBoundary")
            words = []
            with open(cache_mp3, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        start_ms = chunk["offset"] / 10000.0
                        dur_ms = chunk["duration"] / 10000.0
                        words.append({
                            "raw": chunk["text"],
                            "startMs": round(start_ms, 1),
                            "endMs": round(start_ms + dur_ms, 1),
                        })
            json.dump(words, open(cache_json, "w", encoding="utf-8"))
            await asyncio.sleep(0.35)
            return cache_mp3, words
        except Exception as e:
            last_err = e
            await asyncio.sleep(1.5 * (attempt + 1))
    raise last_err


def load_trim_rms_fade(mp3_path: str, sr: int = SR, target_rms: float = 0.145):
    """Decode mp3 to 48kHz mono float32, trim silence, RMS-normalize per line, apply 8ms cosine fades."""
    wav_tmp = mp3_path + ".raw.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", mp3_path, "-ar", str(sr), "-ac", "1", wav_tmp])
    data, _ = sf.read(wav_tmp, dtype="float32")
    os.remove(wav_tmp)

    abs_d = np.abs(data)
    active = np.where(abs_d > 0.0045)[0]
    if len(active) == 0:
        return data, 0.0

    pad_lead = int(0.025 * sr)
    pad_tail = int(0.055 * sr)
    i0 = max(0, int(active[0]) - pad_lead)
    i1 = min(len(data), int(active[-1]) + pad_tail)
    trimmed = data[i0:i1].copy()

    trimmed -= np.mean(trimmed)
    speech_mask = np.abs(trimmed) > 0.015
    if np.any(speech_mask):
        rms = float(np.sqrt(np.mean(trimmed[speech_mask] ** 2)))
        if rms > 1e-5:
            trimmed *= (target_rms / rms)
    trimmed = (0.88 * np.tanh(trimmed / 0.88)).astype(np.float32)

    fade_n = min(int(0.008 * sr), len(trimmed) // 4)
    if fade_n > 1:
        win = 0.5 * (1.0 - np.cos(np.linspace(0, np.pi, fade_n, dtype=np.float32)))
        trimmed[:fade_n] *= win
        trimmed[-fade_n:] *= win[::-1]

    lead_trim_ms = (i0 / sr) * 1000.0
    return trimmed, lead_trim_ms


def normalize_display_tokens(raw_words: list):
    """Merge multi-word spoken numbers/compounds into crisp display tokens while preserving TTS spans."""
    out = []
    i = 0
    n = len(raw_words)
    while i < n:
        w = raw_words[i]
        low = re.sub(r"[^a-z0-9'-]", "", w["raw"].lower())
        nxt = re.sub(r"[^a-z0-9'-]", "", raw_words[i + 1]["raw"].lower()) if i + 1 < n else ""

        if low == "six" and i > 0 and raw_words[i - 1]["raw"].upper() == "GTA":
            out.append({**w, "text": "6"})
            i += 1
            continue
        if low == "ten" and nxt == "k":
            out.append({
                "raw": f"{w['raw']} {raw_words[i + 1]['raw']}",
                "text": "$10K",
                "startMs": w["startMs"],
                "endMs": raw_words[i + 1]["endMs"],
            })
            i += 2
            continue
        if low == "hand" and nxt == "cutting":
            out.append({
                "raw": f"{w['raw']}-{raw_words[i + 1]['raw']}",
                "text": "Hand-cutting",
                "startMs": w["startMs"],
                "endMs": raw_words[i + 1]["endMs"],
            })
            i += 2
            continue
        if low == "hours" and nxt == "long":
            out.append({
                "raw": f"{w['raw']}-{raw_words[i + 1]['raw']}",
                "text": "hours-long",
                "startMs": w["startMs"],
                "endMs": raw_words[i + 1]["endMs"],
            })
            i += 2
            continue

        out.append({**w, "text": w["raw"]})
        i += 1
    return out


def restore_punctuation(tokens: list, display_words: list):
    if len(tokens) == len(display_words):
        for t, dw in zip(tokens, display_words):
            t["text"] = dw
        return tokens
    di = 0
    for t in tokens:
        if di < len(display_words):
            st = re.sub(r"[^a-z0-9]", "", t["text"].lower())
            sd = re.sub(r"[^a-z0-9]", "", display_words[di].lower())
            if st == sd:
                t["text"] = display_words[di]
                di += 1
    return tokens


def norm_key(s: str) -> str:
    s = s.lower().strip()
    rep = {"6": "six", "$10k": "ten", "10k": "ten", "postiz": "post", "clipfarm": "clip"}
    clean = re.sub(r"[^a-z0-9$]", "", s)
    return rep.get(clean, re.sub(r"[^a-z0-9]", "", s))


def calibrate_and_verify_with_whisper(wav_path: str, all_words: list, beats_out: list, fps: int = 30):
    from faster_whisper import WhisperModel
    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    segments, _info = model.transcribe(wav_path, word_timestamps=True, vad_filter=False)
    wh_words = []
    for seg in segments:
        for w in (seg.words or []):
            wh_words.append({
                "word": w.word.strip(),
                "startMs": round(w.start * 1000.0, 1),
                "endMs": round(w.end * 1000.0, 1),
            })

    beat_shifts = {}
    matched_pairs = []
    used_wh = set()

    for w in all_words:
        k = norm_key(w["raw"].split()[0])
        k_disp = norm_key(w["text"])
        best_i, best_d = None, 1e9
        for wi, ww in enumerate(wh_words):
            if wi in used_wh:
                continue
            wk = norm_key(ww["word"])
            if not wk:
                continue
            d = abs(ww["startMs"] - w["startMs"])
            if d < 320 and (wk == k or wk == k_disp or (len(wk) >= 3 and (k.startswith(wk) or wk.startswith(k)))):
                if d < best_d:
                    best_d = d
                    best_i = wi
        if best_i is not None:
            used_wh.add(best_i)
            ww = wh_words[best_i]
            matched_pairs.append((w, ww["startMs"]))
            beat_shifts.setdefault(w["beatId"], []).append(ww["startMs"] - w["startMs"])

    applied_beat_shifts = {}
    for b in beats_out:
        bid = b["id"]
        ds = beat_shifts.get(bid, [])
        if len(ds) >= 3:
            med = float(np.median(ds))
            applied_beat_shifts[bid] = round(float(np.clip(med, -60.0, 60.0)), 1)
        else:
            applied_beat_shifts[bid] = 0.0

    beat_bounds = {b["id"]: (b["startSec"] * 1000.0, b["endSec"] * 1000.0) for b in beats_out}
    matched_map = {id(w): wh_s for (w, wh_s) in matched_pairs}
    for w in all_words:
        sh = applied_beat_shifts.get(w["beatId"], 0.0)
        b_lo, b_hi = beat_bounds[w["beatId"]]
        orig_dur = max(100.0, w["endMs"] - w["startMs"])
        w["ttsStartMs"] = w["startMs"]
        cal_start = max(b_lo, w["startMs"] + sh)
        if id(w) in matched_map:
            wh_s = matched_map[id(w)]
            if abs(wh_s - cal_start) <= 140.0:
                cal_start = max(b_lo, wh_s)
        w["startMs"] = round(cal_start, 1)
        w["endMs"] = round(min(b_hi - 20.0, cal_start + orig_dur), 1)

    for i in range(1, len(all_words)):
        prev = all_words[i - 1]
        cur = all_words[i]
        if cur["startMs"] < prev["startMs"] + 40.0:
            cur["startMs"] = round(prev["startMs"] + 40.0, 1)
        if cur["startMs"] < prev["endMs"]:
            prev["endMs"] = cur["startMs"]
        if cur["endMs"] < cur["startMs"] + 50.0:
            cur["endMs"] = round(cur["startMs"] + 50.0, 1)

    for w in all_words:
        sf_i = int(round((w["startMs"] / 1000.0) * fps))
        ef_i = max(sf_i + 2, int(round((w["endMs"] / 1000.0) * fps)))
        w["startFrame"] = sf_i
        w["endFrame"] = ef_i
    for i in range(1, len(all_words)):
        prev = all_words[i - 1]
        cur = all_words[i]
        if cur["startFrame"] <= prev["startFrame"]:
            cur["startFrame"] = prev["startFrame"] + 1
            cur["endFrame"] = max(cur["startFrame"] + 2, cur["endFrame"])
        if prev["endFrame"] > cur["startFrame"]:
            prev["endFrame"] = cur["startFrame"]

    true_errs = [abs(w["startMs"] - wh_s) for (w, wh_s) in matched_pairs]
    overlaps = sum(1 for i in range(1, len(all_words)) if all_words[i]["startFrame"] < all_words[i - 1]["endFrame"])
    min_dur_ms = min(w["endMs"] - w["startMs"] for w in all_words)

    return {
        "whisperWordCount": len(wh_words),
        "matchedWords": len(matched_pairs),
        "totalWords": len(all_words),
        "matchCoveragePct": round(100.0 * len(matched_pairs) / max(1, len(all_words)), 1),
        "perBeatCalibrationShiftMs": applied_beat_shifts,
        "trueMedianAcousticErrMs": round(float(np.median(true_errs)), 1) if true_errs else 0.0,
        "trueP90AcousticErrMs": round(float(np.percentile(true_errs, 90)), 1) if true_errs else 0.0,
        "minWordDurationMs": round(min_dur_ms, 1),
        "frameOverlaps": overlaps,
    }


def build_caption_pages(words: list):
    """Group words into crisp 1-2 word karaoke pages without crossing punctuation (including commas) or >220ms pauses."""
    KEEP_TOGETHER = {
        ("gta", "6"), ("content", "rewards"), ("fact", "check"),
        ("a", "month"), ("per", "view"), ("real", "work"), ("you", "get"),
    }
    pages = []
    i = 0
    n = len(words)
    while i < n:
        w0 = words[i]
        can_pair = False
        if i + 1 < n:
            w1 = words[i + 1]
            same_beat = (w0["beatId"] == w1["beatId"])
            gap_ms = w1["startMs"] - w0["endMs"]
            ends_clause = w0["text"].endswith((".", "?", "!", ":", ","))
            next_is_protected = False
            if i + 2 < n:
                pair2 = (
                    re.sub(r"[^a-z0-9]", "", w1["text"].lower()),
                    re.sub(r"[^a-z0-9]", "", words[i + 2]["text"].lower()),
                )
                if pair2 in KEEP_TOGETHER:
                    next_is_protected = True
            pair_now = (
                re.sub(r"[^a-z0-9]", "", w0["text"].lower()),
                re.sub(r"[^a-z0-9]", "", w1["text"].lower()),
            )
            if pair_now in KEEP_TOGETHER and same_beat:
                can_pair = True
            elif same_beat and not ends_clause and not next_is_protected and gap_ms <= 220.0:
                if len(w0["text"]) + len(w1["text"]) <= 15:
                    can_pair = True

        chunk = [w0, words[i + 1]] if can_pair else [w0]
        i += len(chunk)
        pages.append({
            "beatId": chunk[0]["beatId"],
            "text": " ".join(c["text"] for c in chunk),
            "startMs": chunk[0]["startMs"],
            "endMs": chunk[-1]["endMs"],
            "startFrame": chunk[0]["startFrame"],
            "endFrame": chunk[-1]["endFrame"],
            "words": chunk,
        })
    return pages


def write_srt(pages: list, srt_path: str):
    def fmt(ms):
        ms_i = max(0, int(round(ms)))
        h = ms_i // 3600000
        m = (ms_i % 3600000) // 60000
        s = (ms_i % 60000) // 1000
        r = ms_i % 1000
        return f"{h:02d}:{m:02d}:{s:02d},{r:03d}"

    lines = []
    for idx, p in enumerate(pages, 1):
        lines.append(f"{idx}\n{fmt(p['startMs'])} --> {fmt(p['endMs'])}\n{p['text']}\n")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


async def main():
    cfg = json.load(open(BEATS_PATH, encoding="utf-8"))
    fps = cfg["fps"]
    voice = cfg["voice"]
    rate = cfg.get("voiceRate", "+2%")
    beats_cfg = cfg["beats"]

    rendered = []
    for b in beats_cfg:
        bid = b["id"]
        text = b["tts"].strip()
        if not text:
            rendered.append({"beat": b, "samples": None, "leadTrimMs": 0.0, "rawWords": [], "speechDur": 0.0})
            continue
        mp3_path = os.path.join(LINES_DIR, f"{bid}.mp3")
        actual_mp3, raw_words = await synth_line(text, voice, rate, mp3_path)
        samples, lead_trim_ms = load_trim_rms_fade(actual_mp3, SR)
        speech_dur = len(samples) / SR
        rendered.append({
            "beat": b,
            "samples": samples,
            "leadTrimMs": lead_trim_ms,
            "rawWords": raw_words,
            "speechDur": speech_dur,
        })
        print(f"  {bid}: speech={speech_dur:.2f}s, rawWords={len(raw_words)}, leadTrim={lead_trim_ms:.0f}ms")

    cursor = 0.0
    schedule = []
    for idx, item in enumerate(rendered):
        b = item["beat"]
        start_s = cursor
        if item["samples"] is None:
            dur = max(2.4, min(3.0, 61.8 - start_s))
            if start_s + dur < 60.5:
                dur = 60.8 - start_s
            end_s = start_s + dur
            schedule.append({**item, "startSec": start_s, "endSec": end_s, "speechStartSec": start_s})
            cursor = end_s
            continue

        lead_in = 0.14 if idx == 0 else 0.18
        speech_start = start_s + lead_in
        natural_dur = lead_in + item["speechDur"] + b["pauseAfterSec"]
        dur = max(b["minDurSec"], natural_dur)
        dur = min(dur, max(6.0, lead_in + item["speechDur"] + 0.20))
        end_s = start_s + dur
        schedule.append({**item, "startSec": start_s, "endSec": end_s, "speechStartSec": speech_start})
        cursor = end_s

    total_frames = int(round(cursor * fps))
    total_sec = round(total_frames / fps, 3)
    for i, s in enumerate(schedule):
        sf_i = int(round(s["startSec"] * fps))
        ef_i = int(round(s["endSec"] * fps)) if i + 1 < len(schedule) else total_frames
        s["startFrame"] = sf_i
        s["endFrame"] = ef_i
        s["startSec"] = round(sf_i / fps, 3)
        s["endSec"] = round(ef_i / fps, 3)

    print(f"\nScheduled total: {total_sec:.3f}s ({total_frames} frames @ {fps}fps)")

    buf = np.zeros(int(round(total_sec * SR)), dtype=np.float32)
    all_words = []
    beats_out = []

    for s in schedule:
        b = s["beat"]
        beat_words = []
        if s["samples"] is not None:
            pos = int(round(s["speechStartSec"] * SR))
            end_pos = min(len(buf), pos + len(s["samples"]))
            buf[pos:end_pos] += s["samples"][:end_pos - pos]

            shifted = []
            for w in s["rawWords"]:
                st = s["speechStartSec"] * 1000.0 + (w["startMs"] - s["leadTrimMs"])
                en = s["speechStartSec"] * 1000.0 + (w["endMs"] - s["leadTrimMs"])
                st = max(s["startSec"] * 1000.0, st)
                en = max(st + 100.0, min(s["endSec"] * 1000.0 - 25.0, en))
                shifted.append({"raw": w["raw"], "startMs": round(st, 1), "endMs": round(en, 1)})

            norm_tokens = normalize_display_tokens(shifted)
            norm_tokens = restore_punctuation(norm_tokens, b.get("displayWords", []))
            for t in norm_tokens:
                entry = {
                    "text": t["text"],
                    "raw": t["raw"],
                    "beatId": b["id"],
                    "startMs": t["startMs"],
                    "endMs": t["endMs"],
                }
                beat_words.append(entry)
                all_words.append(entry)

        beats_out.append({
            "id": b["id"],
            "set": b["set"],
            "camera": b["camera"],
            "topicLine1": b["topicLine1"],
            "topicLine2": b["topicLine2"],
            "stamp": None,
            "startSec": s["startSec"],
            "endSec": s["endSec"],
            "durationSec": round(s["endSec"] - s["startSec"], 3),
            "startFrame": s["startFrame"],
            "endFrame": s["endFrame"],
            "speechDurSec": round(s["speechDur"], 3),
            "wordCount": len(beat_words),
            "tts": b["tts"],
        })

    peak = float(np.max(np.abs(buf)))
    if peak > 0:
        buf = buf * (0.72 / peak)
    stereo = np.stack([buf, buf], axis=-1)
    voice_wav = os.path.join(AUDIO_DIR, "voice.wav")
    sf.write(voice_wav, stereo, SR, subtype="PCM_16")

    print("Running faster-whisper per-beat acoustic calibration & verification...")
    ver = calibrate_and_verify_with_whisper(voice_wav, all_words, beats_out, fps)
    print("Whisper verification:", json.dumps(ver, indent=2))

    for b_out in beats_out:
        b_cfg = next(x for x in beats_cfg if x["id"] == b_out["id"])
        if b_cfg.get("stamp"):
            st_cfg = b_cfg["stamp"]
            cue = st_cfg["cueWord"].lower().strip(".,?!")
            cue_frame = b_out["startFrame"] + 45
            for w in all_words:
                if w["beatId"] == b_out["id"] and w["text"].lower().strip(".,?!") == cue:
                    cue_frame = max(b_out["startFrame"] + 2, w["startFrame"] - 2)
                    break
            b_out["stamp"] = {
                "label": st_cfg["label"],
                "kind": st_cfg["kind"],
                "triggerFrame": cue_frame,
                "triggerSec": round(cue_frame / fps, 3),
            }

    pages = build_caption_pages(all_words)

    remotion_captions = [
        {
            "text": (" " if idx > 0 else "") + w["text"],
            "startMs": int(round(w["startMs"])),
            "endMs": int(round(w["endMs"])),
            "timestampMs": int(round(w["startMs"])),
            "confidence": 1.0,
        }
        for idx, w in enumerate(all_words)
    ]

    out_json = {
        "title": cfg["title"],
        "voice": voice,
        "voiceRate": rate,
        "fps": fps,
        "durationSec": total_sec,
        "durationInFrames": total_frames,
        "totalWords": len(all_words),
        "avgWps": round(len(all_words) / beats_out[-2]["endSec"], 2),
        "whisperVerification": ver,
        "beats": beats_out,
        "words": all_words,
        "pages": pages,
        "captions": remotion_captions,
    }
    words_path = os.path.join(PROJECT_ROOT, "words.json")
    with open(words_path, "w", encoding="utf-8") as f:
        json.dump(out_json, f, indent=2, ensure_ascii=False)
    print(f"Wrote {words_path} ({len(pages)} caption pages)")

    srt_path = os.path.join(PROJECT_ROOT, "captions.srt")
    write_srt(pages, srt_path)
    print(f"Wrote {srt_path}")


if __name__ == "__main__":
    asyncio.run(main())
