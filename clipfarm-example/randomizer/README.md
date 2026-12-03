# Clip Farm shorts randomizer

Picks the feature, angle (hook type) and art style for every Clip Farm daily short using real randomness
(`secrets.SystemRandom`) with hard rules, and hands the build a feedback brief from Ashen's good/bad examples.

## Rules (enforced by pick.py)
- No feature, angle or style from the last **6** shorts (3 days at 2/day). Other slots' still-pending picks count too.
- A feature+angle combo is never reused (falls back to "not in last 60" only after ~300 shorts).
- `BAN-*` tags in `../BAD-EXAMPLES.md` are hard-excluded; `GOOD-*` tags (GOOD-EXAMPLES.md, WHAT-WORKED.md) and GOOD verdicts in HISTORY get a 1.6x weight (still random). `BAD-*` tags are a 0.4x down-weight (not a ban); GOOD and BAD on the same id multiply. Used for weak Instagram Trial Reel angles.
- Optional QA layer: the mromidev `claude-animated-shorts` stills / contact-sheet / frame-QA scripts (vendored in this repo under `references/third-party/claude-animated-shorts/templates/scripts/`) can be run on any code-rendered short. They do not affect the roll. Style id `painted-3d-town-ink` is that skill's look.
- Claude framing ("Claude + clipping = money", name Claude, real Claude UI) is an overlay: p=0.6 only when neither of the last 2 shorts used it => ~1 in 3.7, never back to back, max 1 in any 3. When on, the feature must be one Claude can run via the Clip Farm MCP.
- Hooks: `check_hook.py` fails a draft that is too close to any logged hook (char ratio > 0.6, word overlap > 0.5, a shared 4-word phrase, or the same 3-word opener), contains a swear, or is a flat statement-only hook with no open loop (no question, challenge, contrarian, how-to/why/secret/mistake, or viewer "you/your"). Locked 2026-11-26: hook in 2s with a question/open loop -> withhold the answer until the final seconds -> visible before/after payoff right before the CTA.

## Files
- `MASTER.json`: features (verified on clip-farm.com + /docs, 2026-11-25), angles, styles, rule knobs.
- `HISTORY.jsonl`: one line per finished short (backfilled from IDEA-LOG/STYLE-LOG). The Clip Farm rows are kept as a worked example with file paths removed. Empty it to start fresh for another brand.
- `WHAT-WORKED.md`: local cache of your "what worked" tracker + GOOD tags.
- `../<date>-<slot>/PICK.json`: the slot's pending pick (re-running pick.py re-shows it; `--reroll` discards it).

## Commands for each short (two slots a day: a and b)
```bash
cd clipfarm-example/randomizer
# 0. refresh feedback: read ../GOOD-EXAMPLES.md, ../BAD-EXAMPLES.md and WHAT-WORKED.md;
#    add any new rows + GOOD-*/BAN-* tags.
# 1. roll (writes ../$DATE-$SLOT/PICK.json and prints the PICK + FEEDBACK BRIEF)
python3 pick.py --date $DATE --slot $SLOT
# 2. build EXACTLY the picked feature + angle + style (+ Claude framing if ON), following every line of the brief.
# 3. before VO/render: check the spoken hook; on FAIL rewrite it and re-check until PASS
python3 check_hook.py "exact spoken hook"
# 4. after the final is delivered:
python3 log.py --date $DATE --slot $SLOT --title "short title" --hook "exact spoken hook" --file out/clipfarm-daily-$DATE-$SLOT.mp4
#    then append the full entry to ../IDEA-LOG.md and a row to STYLE-LOG.md as before.
# 5. when the reviewer gives a verdict:
python3 log.py --set-verdict $DATE $SLOT GOOD   # or BAD / MIXED; BAD also needs a BAD-EXAMPLES.md entry (+ BAN-* tag if they rejected the style/angle)
```
Never pick by hand, never swap the roll. If the pick is truly unbuildable, `python3 pick.py --date $DATE --slot $SLOT --reroll` once and note why in IDEA-LOG.

## Self-test
```bash
python3 pick.py --simulate 600 --no-brief   # must end "NO rule breaks"
python3 pick.py --dry-run --no-brief        # writes nothing
python3 check_hook.py --self-test           # must end "ALL CHECKS PASSED"
```
