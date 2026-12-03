# Clip Farm daily shorts: BAD EXAMPLES, read this first

Every entry is real output Ashen rejected. Read all of them before writing a script, picking a voice or rendering.

## BAD EXAMPLE: Clip Farm daily "Secret Word" (2026-11-21)

- **What it was:** floating one-eyed knight-orb gatekeeper at a low-poly castle drawbridge, pitching Secret word clipping with a "your stream needs a password" metaphor. Hook: "Best moment. Nobody clipped it."
- **Voice used:** edge-tts `en-US-BrianNeural`, rate -11% (hook +12%), pitch +0Hz, 0.19s gaps between beats, ~147 wpm overall.
- **Ashen's verdict (verbatim):** "visually, it looks cool, but everything needs to be much faster. The voice, the cadence, also sounds inhumane and needs to be speaking much faster as for the content, that's also shit. The hook was horrible, and the actual stuff itself was pretty boring, so let's mark this video here wherever you need to as an example of poor output." Also: the audio "sounds like shit, super slow and robotic."
- **What was fine:** the visuals (low-poly world, host, props). Keep that bar.

### Do NOT repeat
1. **Slow pacing.** No 4-6s beats with ~2.3 words/sec. No slowed-down TTS (negative rate), and no padded gaps between lines. Cut every pause that isn't a punchline. Visual changes and cuts should come faster too.
2. **Slow, robotic TTS.** No edge-tts / Azure neural "announcer" voices (BrianNeural, AndrewMultilingual, Christopher, Eric), and none slowed down. The VO must sound like an energetic young creator talking fast to a friend (~180-200 wpm, natural cadence, real emphasis). Audition voices before building, and pick the most human one.
3. **Soft metaphor hook.** "Best moment. Nobody clipped it." plus a "password / gatekeeper" metaphor is too soft and too abstract. The hook has to be a blunt, relatable pain said in plain creator language in the first second, e.g. "you've seen people using AI to clip their streams. but when you try it? it looks like ass." Name the real frustration, then hit Clip Farm as the fix.
4. **Boring explainer middle.** No settings walkthrough read out line by line ("in settings, pick a trigger phrase... walking around outside? just chatting at your desk?"). No feature-list narration. Each beat needs a payoff, a joke, a contrast or a visible before/after, not a calm description.
5. **Pretty but slow is still a fail.** Good visuals don't save a weak hook, a boring script or a robotic voice. A critic should fail the script and VO before any render time is spent.


## BAD PATTERN: Statement-only hooks and early-payoff reveals (locked 2026-11-26)

Ashen locked hook architecture after two reference videos (Robert McKeaveney + @itsliamjonsson). These are craft failures, not angle bans — do not add BAN-* tags for them. "Streamers drop gold" already has a performance down-weight (`BAD-ANGLE: real-streamer-photo`); this section is about the hook shape itself.

### Do NOT repeat
1. **Statement-only hook.** "Streamers drop gold" is a flat claim with no question, no open loop, and no "your". If viewers aren't asking a question, they won't stay for an answer. Same problem with abstract-topic hooks about "clippers" or "streamers" in general, instead of the viewer's own result ("your VOD", "your clips").
2. **Early payoff.** Do not reveal the Clip Farm feature or fix at second 5. Structure is a question -> build-up -> the answer at the very end, dropped in the final seconds right before "comment CLIP".
3. **Pretty openers that don't ask.** Walking into frame or pretty animation only buys about 3 seconds, not retention. Frame 1 has to show the problem state or tension, or the hook is just a reason to stop scrolling.
4. **Spoken payoff with no visible before/after.** The answer should land as a picture on the exact word or beat (missed clip vs the Clip Farm clip), not only as a line of VO.
5. **No visual reset.** Don't sit on one setup for the whole short. Swap the example, change the angle, or cut hard every 8–10 seconds, including a reset right before the reveal.

## MACHINE TAGS (read by randomizer/pick.py; ids from randomizer/MASTER.json)
<!-- One tag per line. BAN-ANGLE / BAN-STYLE / BAN-FEATURE hard-exclude an id from every pick. -->
BAN-ANGLE: metaphor-world  (2026-11-21 Secret Word: soft metaphor hook + boring explainer middle. Visuals were fine, so low-poly-3d is NOT banned.)

- BAD / BANNED (Ashen 2026-11-25): any line about getting paid for clips or submitting to campaigns WITHOUT naming contentrewards.com. Always name-drop it (partnership), e.g. "then submit them to campaigns on sites like contentrewards.com" or "get paid by submitting them to contentrewards.com", and show the real Content Rewards logo on screen when it is said.

## PERFORMANCE (2026-11-25 Instagram Trial Reels — down-weight, not a craft ban)
These shipped. Ashen did not reject the craft. Views were weak, so the randomizer down-weights the angles (BAD-ANGLE, 0.4x), it does not BAN them.
- "Why Clippers Don't Get Paid" — 491 views (screenshot 2:05pm ET; Fortnite-style 3D character, CLIPPER PAYOUT: LOCKED). Angle logged as `two-character`.
- "Streamers Drop Gold" — about 200 views (Ashen; not in the screenshot). Mapped to 2026-11-23 "Top streamers optimize for clips" / "Why top streamers blow up". Angle logged as `real-streamer-photo`. Craft was previously approved.

<!-- BAD-ANGLE / BAD-STYLE / BAD-FEATURE = 0.4x down-weight (still eligible). BAN-* remains a hard exclude. -->
BAD-ANGLE: two-character  (2026-11-25: "Why Clippers Don't Get Paid", 491 views)
BAD-ANGLE: real-streamer-photo  (2026-11-25: "Streamers Drop Gold" / streamer-habits, ~200 views)

## BAD: 2026-11-26-b ("Your stream just ended. What if your clips were already waiting?", risograph-zine)
- **Ashen's verdict (2026-11-26 6:06pm ET):** "this one kinda sucked pretty ugly stylin"
- **What failed:** `risograph-zine` art style looked ugly / flat / off-vibe (plus recreated Claude UI instead of real capture). Hard-ban `risograph-zine` from future picks.

BAN-STYLE: risograph-zine  (2026-11-26-b: Ashen "this one kinda sucked pretty ugly stylin")

## BAD: 2026-11-28 daily short "i clipped 60 seconds with one word" (low-poly-3d)
- **Ashen verdict (2026-11-28):** the low-poly-3d style was "lowkey so ugly".
- Do not roll low-poly-3d for Clip Farm daily shorts.

BAN-STYLE: low-poly-3d  (2026-11-28 "i clipped 60 seconds with one word": Ashen "lowkey so ugly")

## HARD RULE (Ashen 2026-11-29 1:56am ET, ALL content)
Never burn a big title / title screen / large title text into the render. Ashen adds titles himself in the TikTok/IG in-app editor so the algorithm sees in-app editing. Keep VO-matched word captions and non-title UI (HUD, badges, logos, CTA end card). In the report, give the exact suggested title text + placement/timing instead.

## HARD RULES folded 2026-12-01 (from chat)
- Ashen 2026-11-30: any image placed over something else in a video MUST have a transparent background (logos, photos, props overlaid).
- Ashen 2026-11-29: Clip Farm content never uses the Apple Notes / notepad UI; never a white background behind the Twitch logo.
