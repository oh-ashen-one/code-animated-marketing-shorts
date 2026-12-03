"""Shared helpers for the Clip Farm shorts randomizer."""
import datetime as dt
import difflib
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
DAILY = HERE.parent
MASTER = HERE / "MASTER.json"
HISTORY = HERE / "HISTORY.jsonl"
WHAT_WORKED = HERE / "WHAT-WORKED.md"
GOOD = DAILY / "GOOD-EXAMPLES.md"
BAD = DAILY / "BAD-EXAMPLES.md"

SWEARS = {"ass", "shit", "fuck", "fucking", "damn", "bitch", "hell", "crap", "dick", "piss"}


def load_master():
    return json.loads(MASTER.read_text())


def load_history():
    if not HISTORY.exists():
        return []
    rows = [json.loads(l) for l in HISTORY.read_text().splitlines() if l.strip()]
    return sorted(rows, key=lambda r: r["ts"])


def slot_dir(date, slot):
    return DAILY / f"{date}-{slot}"


def pending_picks(exclude_dir=None, days=3):
    """Picks made but not yet logged (e.g. slot a still building when slot b rolls)."""
    out = []
    cutoff = dt.date.today() - dt.timedelta(days=days)
    for p in sorted(DAILY.glob("*/PICK.json")):
        if exclude_dir and p.parent.resolve() == Path(exclude_dir).resolve():
            continue
        try:
            d = json.loads(p.read_text())
        except Exception:
            continue
        if d.get("status") == "pending" and dt.date.fromisoformat(d["date"]) >= cutoff:
            out.append(d)
    return out


def read_tags(*paths):
    """Collect MACHINE TAG lines like 'BAN-STYLE: id' / 'GOOD-ANGLE: id' / 'BAD-ANGLE: id' (down-weight)."""
    tags = {}
    for path in paths:
        if not Path(path).exists():
            continue
        for line in Path(path).read_text().splitlines():
            m = re.match(r"^\s*(BAN|GOOD|BAD)-(ANGLE|STYLE|FEATURE):\s*([a-z0-9-]+)", line)
            if m:
                tags.setdefault((m.group(1), m.group(2).lower()), set()).add(m.group(3))
    return tags


def norm(text):
    text = text.lower().replace("’", "'")
    text = re.sub(r"[^a-z0-9' ]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def ngrams(tokens, n):
    return {" ".join(tokens[i:i + n]) for i in range(len(tokens) - n + 1)}


def hook_similarity(a, b):
    """Return (too_close: bool, reasons: list[str], ratio: float)."""
    na, nb = norm(a), norm(b)
    ta, tb = na.split(), nb.split()
    ratio = difflib.SequenceMatcher(None, na, nb).ratio()
    jacc = len(set(ta) & set(tb)) / max(1, len(set(ta) | set(tb)))
    shared4 = ngrams(ta, 4) & ngrams(tb, 4)
    reasons = []
    if ratio > 0.6:
        reasons.append(f"char similarity {ratio:.2f} > 0.60")
    if jacc > 0.5:
        reasons.append(f"word overlap {jacc:.2f} > 0.50")
    if shared4:
        reasons.append("shared 4-word phrase: " + "; ".join(sorted(shared4)[:3]))
    if len(ta) >= 3 and ta[:3] == tb[:3]:
        reasons.append("same 3-word opener: " + " ".join(ta[:3]))
    return bool(reasons), reasons, ratio



# Signals that a hook opens a loop in the first 2 seconds (Ashen lock, 2026-11-26).
# Any one hit is enough. Flat statement-only hooks with none of these fail.
OPEN_LOOP_PATTERNS = (
    (r"\?", "question mark"),
    (r"\b(why|how|what|which|who|when|where)\b", "question word (why/how/what/...)"),
    (r"\b(can you|do you|did you|are you|is your|does your|have you|would you|will you|won'?t you|ever wonder)\b",
     "direct question to the viewer"),
    (r"\b(your|you'?re|you)\b", "viewer you/your"),
    (r"\bonly\s+\d+\s*%|\b\d+\s*%", "rarity/challenge percent"),  # no trailing \b: % is non-word, so \b fails before a space
    (r"\b(pause|challenge|beat this|try to|speed ?run)\b", "challenge"),
    (r"\b(secret|mistake|wrong|terrible|worst|this is why|don'?t|stop|never|actually)\b",
     "contrarian / secret / mistake"),
    (r"\b(find any|here'?s how|how to|the trick|the fix)\b", "how-to promise"),
)

OPEN_LOOP_GUIDANCE = (
    "flat statement-only hook: no question, open loop, contrarian, challenge, "
    "how-to/why/secret/mistake, or viewer 'you/your'. "
    "Rewrite so the first 2 seconds ask a question or put the problem in frame 1. "
    "Structure: question -> build-up -> the answer at the very end, right before the CTA "
    "(do not reveal the Clip Farm fix at second 5). Prefer 'your' (the viewer's result). "
    "Good: \"Only 1% can clip the best moment\" / \"Find any moment in your VOD\" / "
    "\"One setting for your whole six hour VOD? No wonder your clips miss.\" "
    "Bad: \"Streamers drop gold\"."
)


def open_loop_source(hook):
    """Lowercase hook that keeps ? and % (norm() strips both)."""
    text = hook.lower().replace("’", "'")
    text = re.sub(r"[^a-z0-9'%? ]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def open_loop_hits(hook):
    """Return [(pattern_name, fragment), ...] for open-loop signals found in the hook."""
    source = open_loop_source(hook)
    hits = []
    for pat, name in OPEN_LOOP_PATTERNS:
        m = re.search(pat, source, flags=re.IGNORECASE)
        if m:
            hits.append((name, m.group(0)))
    return hits


def check_open_loop(hook):
    """Return a problem list (empty = pass) if the hook is a flat statement with no open loop."""
    if open_loop_hits(hook):
        return []
    return [("OPEN-LOOP", OPEN_LOOP_GUIDANCE)]


def check_hook(hook, history=None):
    history = load_history() if history is None else history
    problems = []
    bad_words = [w for w in norm(hook).split() if w in SWEARS]
    if bad_words:
        problems.append(("SWEARING", f"contains {bad_words} (say/caption AHH instead)"))
    problems.extend(check_open_loop(hook))
    for row in history:
        old = row.get("hook") or ""
        if not old:
            continue
        close, reasons, _ = hook_similarity(hook, old)
        if close:
            problems.append((f"{row['date']}-{row['slot']} \"{old}\"", "; ".join(reasons)))
    return problems
