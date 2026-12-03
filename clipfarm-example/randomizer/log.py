#!/usr/bin/env python3
"""Log a finished Clip Farm short to HISTORY.jsonl (after the final is delivered).

usage:
  python3 log.py --date 2026-11-25 --slot b --title "..." --hook "exact spoken hook" --file out/x.mp4
  python3 log.py --set-verdict 2026-11-25 b GOOD     # after Ashen's feedback (GOOD | BAD | MIXED | pending)

It uses the feature/angle/style/claude flag from <date>-<slot>/PICK.json (the build must match the roll),
re-checks the hook, appends one line, and marks PICK.json as logged.
You still append the full entry to ../IDEA-LOG.md and a row to STYLE-LOG.md as before.
"""
import argparse
import datetime as dt
import json
import sys
from pathlib import Path

from cf_common import HISTORY, check_hook, load_history, slot_dir


def set_verdict(date, slot, verdict):
    rows = load_history()
    hit = 0
    for r in rows:
        if r["date"] == date and r["slot"] == slot:
            r["verdict"] = verdict
            hit += 1
    if not hit:
        print(f"no history row for {date}-{slot}")
        return 1
    HISTORY.write_text("".join(json.dumps(r) + "\n" for r in rows))
    print(f"set {date}-{slot} verdict={verdict}")
    if verdict == "BAD":
        print("REMINDER: add the BAD entry + any BAN-ANGLE/BAN-STYLE tag to ../BAD-EXAMPLES.md")
    if verdict == "GOOD":
        print("REMINDER: add the GOOD entry (what worked) to ../GOOD-EXAMPLES.md")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--set-verdict", nargs=3, metavar=("DATE", "SLOT", "VERDICT"))
    ap.add_argument("--date")
    ap.add_argument("--slot")
    ap.add_argument("--title")
    ap.add_argument("--hook")
    ap.add_argument("--file", default="")
    ap.add_argument("--force", action="store_true", help="log even if the hook check fails")
    a = ap.parse_args()
    if a.set_verdict:
        return set_verdict(*a.set_verdict)
    if not (a.date and a.slot and a.title and a.hook):
        ap.error("--date, --slot, --title and --hook are required")
    pf = slot_dir(a.date, a.slot) / "PICK.json"
    if not pf.exists():
        print(f"missing {pf}: run pick.py for this slot first")
        return 1
    pick = json.loads(pf.read_text())
    if pick.get("status") == "logged":
        print(f"{a.date}-{a.slot} is already logged")
        return 1
    history = load_history()
    problems = check_hook(a.hook, history)
    if problems and not a.force:
        print("FAIL: hook check failed; rewrite it (or --force if Ashen approved it as-is):")
        for who, why in problems:
            print(f"  - {who}: {why}")
        return 1
    row = {"ts": dt.datetime.now().isoformat(timespec="minutes"), "date": a.date, "slot": a.slot, "title": a.title,
           "feature": pick["feature"], "angle": pick["angle"], "style": pick["style"],
           "claude_framing": pick["claude_framing"], "hook": a.hook, "verdict": "pending",
           "file": a.file, "source": "log.py"}
    with HISTORY.open("a") as f:
        f.write(json.dumps(row) + "\n")
    pick["status"] = "logged"
    pf.write_text(json.dumps(pick, indent=2) + "\n")
    print(f"logged {a.date}-{a.slot}: {pick['feature']} / {pick['angle']} / {pick['style']}"
          f"{' / claude framing' if pick['claude_framing'] else ''}")
    print("REMINDER: also append the full entry to ../IDEA-LOG.md and a row to STYLE-LOG.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
