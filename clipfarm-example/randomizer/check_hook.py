#!/usr/bin/env python3
"""Fail (exit 1) if a draft hook breaks Clip Farm hook rules.

Fails when the hook is too close to any logged hook, contains a swear, or is a
flat statement with no open loop (no question, challenge, contrarian,
how-to/why/secret/mistake, or viewer "you/your").

usage:
  python3 check_hook.py "your draft hook text"
  python3 check_hook.py --self-test
"""
import sys
from cf_common import check_hook, check_open_loop, open_loop_hits

SELF_TEST = (
    # (hook, should_pass_open_loop, label)
    ("Only 1% can clip the best moment", True, "challenge/rarity"),
    ("One setting for your whole six hour VOD? No wonder your clips miss.", True, "question + your"),
    ("Find any moment in your VOD", True, "how-to + your"),
    ("Why your AI clips look like AHH", True, "why + your"),
    ("this is terrible advice — why 99% of clippers miss", True, "contrarian + why"),
    ("Streamers drop gold", False, "flat statement"),
    ("Top streamers optimize for clips", False, "flat statement"),
    ("Clip Farm finds the best moments", False, "flat claim, no loop"),
)


def print_fail(hook, problems):
    loop = [p for p in problems if p[0] == "OPEN-LOOP"]
    other = [p for p in problems if p[0] != "OPEN-LOOP"]
    if loop:
        print(f"FAIL: hook is a flat statement with no open loop.\n  draft: \"{hook}\"")
        for who, why in loop:
            print(f"  - {who}: {why}")
        print("  Guidance: open a question or problem in the first 2 seconds (spoken or in frame 1).")
        print("  Structure: question -> build-up -> the answer at the very end, right before \"comment CLIP\".")
        print("  Prefer \"your\" (the viewer's result). Do not reveal the Clip Farm fix at second 5.")
        print("  Good: \"Only 1% can clip the best moment\" / \"Find any moment in your VOD\"")
        print("  Bad:  \"Streamers drop gold\"")
    if other:
        if loop:
            print()
        print(f"FAIL: hook too close to a logged hook or contains a swear (rewrite it):\n  draft: \"{hook}\"")
        for who, why in other:
            print(f"  - vs {who}: {why}")


def self_test():
    ok = True
    for hook, should_pass, label in SELF_TEST:
        problems = check_open_loop(hook)
        passed = not problems
        status = "PASS" if passed == should_pass else "FAIL"
        if status == "FAIL":
            ok = False
        hits = open_loop_hits(hook)
        hit_s = ", ".join(f"{n} ({frag!r})" for n, frag in hits) or "none"
        expected = "open-loop PASS" if should_pass else "open-loop REJECT"
        print(f"{status}: [{label}] {expected}: \"{hook}\"")
        print(f"       signals: {hit_s}")
        if status == "FAIL":
            print(f"       problems: {problems}")
    print()
    print("self-test:", "ALL CHECKS PASSED" if ok else "FAILURES FOUND")
    return 0 if ok else 1


def main():
    if len(sys.argv) == 2 and sys.argv[1] in {"--self-test", "--test"}:
        return self_test()
    if len(sys.argv) < 2 or not sys.argv[1].strip():
        print(__doc__)
        return 2
    hook = " ".join(sys.argv[1:])
    problems = check_hook(hook)
    if problems:
        print_fail(hook, problems)
        return 1
    hits = open_loop_hits(hook)
    reasons = ", ".join(n for n, _ in hits)
    print(f"PASS: \"{hook}\" is fresh vs all logged hooks and has an open loop ({reasons}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
