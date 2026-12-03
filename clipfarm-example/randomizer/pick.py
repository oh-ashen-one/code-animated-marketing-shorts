#!/usr/bin/env python3
"""Roll feature + angle + art style for the next Clip Farm short (true random, hard rules).

usage:
  python3 pick.py --date 2026-11-25 --slot b            # roll (or re-show) and write <date>-<slot>/PICK.json
  python3 pick.py --date 2026-11-25 --slot b --reroll   # discard the pending pick and roll again
  python3 pick.py --dry-run                             # roll, print, write nothing
  python3 pick.py --simulate 30                         # 30 back-to-back picks in memory, assert no rule breaks

Rules:
  * feature, angle and style must not appear in the last WINDOW (6) shorts = 3 days at 2/day
    (logged history + any other slot's still-pending PICK.json).
  * a feature+angle combo that was ever used is never repeated.
  * BAN-* tags in BAD-EXAMPLES.md are hard-excluded.
  * GOOD-* tags (GOOD-EXAMPLES.md, WHAT-WORKED.md) and GOOD-verdict history get a small weight boost (good_weight, default 1.6x).
  * BAD-* tags (performance down-weights; also in WHAT-WORKED.md / BAD-EXAMPLES.md) get bad_weight (default 0.4x). GOOD and BAD on the same id multiply. BAD tags do not hard-exclude.
  * The mromidev claude-animated-shorts QA / contact-sheet scripts are an optional QA layer (see style painted-3d-town-ink); they do not change the roll.
  * Claude framing ("Claude + clipping = money", name Claude, real Claude UI) is an overlay, rolled at p=0.6
    only if none of the last 2 shorts used it (=> about 1 in 3.7, never twice in a row, max 1 in any 3). When on, the feature
    must be one Claude can run through the Clip Farm MCP (mcp_ok).
Randomness: secrets.SystemRandom (OS entropy), no seed.
"""
import argparse
import datetime as dt
import json
import re
import secrets
import sys

from cf_common import (BAD, GOOD, WHAT_WORKED, load_history, load_master, pending_picks, read_tags,
                       slot_dir)

RNG = secrets.SystemRandom()


def recent(history, n):
    return history[-n:] if n else []


def weighted_choice(items, weights):
    return RNG.choices(items, weights=weights, k=1)[0]


def roll(master, history, tags):
    rules = master["rules"]
    win = rules["window"]
    last = recent(history, win)
    used_f = {r["feature"] for r in last}
    used_a = {r["angle"] for r in last}
    used_s = {r["style"] for r in last}
    combos_ever = {(r["feature"], r["angle"]) for r in history}
    styles_ever = {r["style"] for r in history}

    ban_a = tags.get(("BAN", "angle"), set())
    ban_s = tags.get(("BAN", "style"), set())
    ban_f = tags.get(("BAN", "feature"), set())
    good_a = tags.get(("GOOD", "angle"), set()) | {r["angle"] for r in history if r.get("verdict") == "GOOD"}
    good_s = tags.get(("GOOD", "style"), set()) | {r["style"] for r in history if r.get("verdict") == "GOOD"}
    good_f = tags.get(("GOOD", "feature"), set())
    bad_a = tags.get(("BAD", "angle"), set())
    bad_s = tags.get(("BAD", "style"), set())
    bad_f = tags.get(("BAD", "feature"), set())
    gw = rules["good_weight"]
    bw = rules.get("bad_weight", 0.4)

    def w_id(i, good, bad):
        w = 1.0
        if i in good:
            w *= gw
        if i in bad:
            w *= bw
        return w

    # Claude framing overlay
    cf = rules["claude_framing"]
    lastn = recent(history, cf["cooldown_last_n"])
    last2 = recent(history, 2)  # with the new short this is the last-3 window
    claude_ok = (not any(r.get("claude_framing") for r in lastn)
                 and sum(bool(r.get("claude_framing")) for r in last2) + 1 <= cf["max_in_last_3"])
    claude = claude_ok and RNG.random() < cf["probability_when_eligible"]

    feats = [f for f in master["features"] if f["id"] not in used_f and f["id"] not in ban_f
             and (f.get("mcp_ok") or not claude)]
    angs = [a for a in master["angles"] if a["id"] not in used_a and a["id"] not in ban_a]
    # pick feature+angle jointly so a feature never dead-ends; a combo is never reused, unless every
    # remaining combo is used up (only after ~300 shorts), then a combo must be older than 60 shorts.
    combo_note = ""
    pairs = [(f, a) for f in feats for a in angs if (f["id"], a["id"]) not in combos_ever]
    if not pairs:
        recent_combos = {(r["feature"], r["angle"]) for r in history[-60:]}
        pairs = [(f, a) for f in feats for a in angs if (f["id"], a["id"]) not in recent_combos]
        combo_note = "all fresh combos used; allowed a combo not used in the last 60 shorts"
    if not pairs:
        raise SystemExit("no feature/angle pair left after exclusions; add features or angles to MASTER.json")
    feature, angle = weighted_choice(pairs, [w_id(f["id"], good_f, bad_f) * w_id(a["id"], good_a, bad_a)
                                             for f, a in pairs])
    feats_n, angles_n = len({f["id"] for f, _ in pairs}), len({a["id"] for _, a in pairs})

    styles = [s for s in master["styles"] if s["id"] not in used_s and s["id"] not in ban_s]
    if not styles:
        raise SystemExit("no style left after exclusions; add styles to MASTER.json")
    sw = [w_id(s["id"], good_s, bad_s) * (1.0 if s["id"] in styles_ever else rules["never_used_style_weight"])
          for s in styles]
    style = weighted_choice(styles, sw)

    return {
        "feature": feature["id"], "feature_name": feature["name"], "feature_proof": feature["proof"],
        "angle": angle["id"], "angle_name": angle["name"],
        "style": style["id"], "style_name": style["name"],
        "claude_framing": claude,
        "excluded_last_window": {"features": sorted(used_f), "angles": sorted(used_a), "styles": sorted(used_s)},
        "pool_sizes": {"features": feats_n, "angles": angles_n, "styles": len(styles)},
        "note": combo_note,
    }


def bullets_after(text, start_pat, stop_pat=r"^## "):
    out, on = [], False
    for line in text.splitlines():
        if re.match(start_pat, line):
            on = True
            continue
        if on and re.match(stop_pat, line):
            on = False
        if on and re.match(r"^\s*(- |\d+\. )", line):
            out.append(line.strip())
    return out


def feedback_brief(history):
    good = GOOD.read_text() if GOOD.exists() else ""
    bad = BAD.read_text() if BAD.exists() else ""
    ww = WHAT_WORKED.read_text() if WHAT_WORKED.exists() else ""
    lines = ["FEEDBACK BRIEF (from GOOD-EXAMPLES.md, BAD-EXAMPLES.md, WHAT-WORKED.md; the build must follow all of it)", ""]
    lines.append("DON'T (Ashen rejected these):")
    for b in bullets_after(bad, r"^### Do NOT repeat", r"^#{2,3} "):
        m = re.match(r"^\d+\. \*\*(.+?)\*\*\s*(.*)$", b)
        lines.append(f"  x {m.group(1)} {m.group(2)[:220]}" if m else f"  x {b[:240]}")
    lines.append("")
    lines.append("DO (Ashen approved these):")
    seen = set()
    for sec in re.split(r"(?m)^## ", good)[1:]:
        title, _, body = sec.partition("\n")
        if title.startswith("MACHINE TAGS"):
            continue
        for b in body.splitlines():
            b = b.strip()
            if not b.startswith("- ") or b.startswith("- File") or b in seen:
                continue
            seen.add(b)
            lines.append(f"  + [{title[:48]}] {b[2:][:220]}")
    lines.append("")
    lines.append("WHAT MOVED USERS (WHAT-WORKED.md):")
    for b in ww.splitlines():
        if b.startswith("- "):
            lines.append(f"  * {b[2:][:240]}")
    lines += ["", "STANDING RULES: no swearing (say/caption AHH); the real Clip Farm logo on screen every time \"Clip Farm\" is said;",
              "  build with Gemini Neon; renders on a cloud GPU (Colab), not your workstation; CTA exactly: \"comment CLIP for a code for free hours in DMs\";",
              "  fast ElevenLabs v3 Liam-style VO ~240 wpm, word-by-word captions, every line shown on screen, visual change every 1-2s.",
              "  HOOK ARCHITECTURE (mandatory): Hook in 2s with a question/open loop -> withhold answer until final seconds -> visible before/after payoff right before CTA.",
              "  Frame 1 shows the problem state. Prefer \"your\" (the viewer's result). Mini-loop / visual reset every 8-10s. Simple metaphors beat clutter. Centered 1-3 word captions.",
              "  check_hook.py rejects flat statement-only hooks like \"Streamers drop gold\".",
              "", "HOOKS ALREADY USED (yours must pass check_hook.py):"]
    for r in history:
        lines.append(f"  - {r['date']}-{r['slot']}: \"{r['hook']}\"")
    return "\n".join(lines)


def print_pick(p):
    print("PICK")
    print(f"  feature: {p['feature']} ({p['feature_name']})")
    print(f"           proof from clip-farm.com: {p['feature_proof']}")
    print(f"  angle:   {p['angle']} ({p['angle_name']})")
    print(f"  style:   {p['style']} ({p['style_name']})")
    print(f"  claude framing: {'ON: name Claude, show the real Claude UI running Clip Farm via MCP' if p['claude_framing'] else 'off'}")
    print(f"  (excluded from last window: {p['excluded_last_window']})")


def default_slot():
    return "a" if dt.datetime.now().hour < 14 else "b"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--date", default=dt.date.today().isoformat())
    ap.add_argument("--slot", default=default_slot())
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--reroll", action="store_true")
    ap.add_argument("--simulate", type=int, default=0)
    ap.add_argument("--no-brief", action="store_true")
    args = ap.parse_args()

    master = load_master()
    tags = read_tags(GOOD, BAD, WHAT_WORKED)
    history = load_history()

    if args.simulate:
        sim = list(history)
        w = master["rules"]["window"]
        ok = True
        for i in range(args.simulate):
            p = roll(master, sim, tags)
            last = sim[-w:]
            clash = [k for k in ("feature", "angle", "style") if p[k] in {r[k] for r in last}]
            combo = (not p["note"]) and (p["feature"], p["angle"]) in {(r["feature"], r["angle"]) for r in sim}
            claude_bad = p["claude_framing"] and any(r.get("claude_framing") for r in sim[-2:])
            if clash or combo or claude_bad:
                ok = False
            print(f"{i+1:>3} {p['feature']:<18} {p['angle']:<22} {p['style']:<20} {'CLAUDE' if p['claude_framing'] else '':<7}"
                  f"{'CLASH ' + str(clash) if clash else ''}{' COMBO-REPEAT' if combo else ''}{' CLAUDE-TOO-SOON' if claude_bad else ''}")
            sim.append({"ts": f"sim{i:04d}", "date": "sim", "slot": str(i), **{k: p[k] for k in ("feature", "angle", "style", "claude_framing")}, "hook": ""})
        n_claude = sum(1 for r in sim[len(history):] if r["claude_framing"])
        print(f"\nsimulated {args.simulate}: {'NO rule breaks' if ok else 'RULE BREAKS FOUND'}; claude framing {n_claude}/{args.simulate}")
        return 0 if ok else 1

    d = slot_dir(args.date, args.slot)
    pick_file = d / "PICK.json"
    if pick_file.exists() and not args.reroll and not args.dry_run:
        p = json.loads(pick_file.read_text())
        print(f"(existing {p.get('status')} pick for {args.date}-{args.slot}; use --reroll to discard it)")
        print_pick(p)
    else:
        window_hist = history + pending_picks(exclude_dir=d)
        p = roll(master, window_hist, tags)
        p.update({"date": args.date, "slot": args.slot, "status": "pending",
                  "rolled_at": dt.datetime.now().isoformat(timespec="seconds")})
        print_pick(p)
        if args.dry_run:
            print("(dry run: nothing written)")
        else:
            d.mkdir(parents=True, exist_ok=True)
            pick_file.write_text(json.dumps(p, indent=2) + "\n")
            print(f"wrote {pick_file}")
    if not args.no_brief:
        print()
        print(feedback_brief(history))
    return 0


if __name__ == "__main__":
    sys.exit(main())
