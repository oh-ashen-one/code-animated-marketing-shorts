# Style: 100% Procedural Blender Cycles POV Film + Colab GPU Render (16:9 / 60s)

Proven 2026-11-23 on a 60.0s (`1440`-frame, `1920×1080`, `24 fps`) four-scene first-person POV film ("What if you were inside four iconic wizarding-school moments?"), adapted from the single-file King's Landing POV architecture and scaled to multi-scene 1080p Cycles rendered remotely on Google Colab GPUs.

- **Zero downloaded 3D/audio assets:** 100% Python + Blender `5.2.0 LTS` Cycles + NumPy motion/audio + `ffmpeg` muxing. Only external artifacts are the official Blender 5.2.0 Linux x64 tarball on Colab and stock ElevenLabs v3 narration via fal.
- **Proven cost & speed:** `1440 / 1440` 1080p `48`-sample `OPTIX` frames rendered on `2× NVIDIA L4` GPUs (`1.94 units/hr` each) in **`3 h 36 m`** active wall time for **`12.84` Colab compute units** total.

---

## 1. Architecture (Single Source of Truth)

- **Single `build.py` CLI** with modes: `--mode test|frames|audio|mux|verify|all`, plus `--device METAL|OPTIX|CUDA|CPU`, `--samples`, `--width/--height`, `--frames`, `--frame-list FILE`, `--start/--end`, `--resume`, `--save-blend`.
- **Fixed RNG seed** so local low-res self-debug builds and remote Colab Linux VMs construct identical geometry (`3,203` objects built in `~24 s` on L4).
- **World-space scene isolation:** place each 15-second scene in its own world zone (`x = 0, 600, 1200, 1800`) so there is zero cross-scene light bleed or geometry overlap. Animate world background color/strength and per-scene key lights by frame.
- **Single NumPy choreography source (`compute_motion_data()`):** outputs per-frame camera position/yaw/pitch/roll/DOF focus, gait bob/sway/roll, impact/explosion/flash frame indices, creature flight curves, and muffle/cheering envelopes. Both Blender keyframes and procedural NumPy audio synthesis read the **exact same arrays** — producing sub-frame A/V sync (`0.27`–`1.11` frames measured).
- **Seamless in-camera transitions (no hard cuts):**
  - *Flash wipe:* camera-parented emissive plane at `z = -0.07` + whip pan with motion blur; teleport on the brightest opaque frame.
  - *Foreground occluder wipe:* camera-near dark wing/object sweeping across lens to black; teleport on the black peak frame.
  - *Match-tilt:* tilt straight up (`+82°`) into an open starfield, teleport at zenith to a second scene sharing the identical starfield, tilt down.
  - *End fade:* whiteout flash → smooth white-to-black ramp over the final ~12 frames with fog and nearby lights faded to zero.
- **Generic procedural IP discipline:** recognize moments by costume silhouette, color palette, staging, and pictogram props only — never copy film crests/logos, actor likenesses, trademark text, or melodies.

---

## 2. Blender 5.2 Cycles Craft & Hard-Won Gotchas

- **Render settings (full frames):** `1920×1080`, `24 fps`, **`48` samples**, adaptive threshold `0.025`, OIDN (`denoising_use_gpu = True` on GPU), motion blur shutter `0.42`, `AgX - Medium High Contrast`, `scene.render.use_persistent_data = True` (reuses BVH across all 24 frames in a chunk), tuned volume step rate so fog/smoke does not blow up frame times.
- **Recursive `hide_render` trap (CRITICAL):** setting `root_obj.hide_render = True` in Blender **does not hide child meshes**. Any multi-part prop/character hidden only at its parent empty will leave floating child meshes in front of the lens (e.g., stray hats, premature ghosts, floating POV hands). Always use a recursive `set_tree_hide(obj, hide, frame)` helper traversing `[obj] + list(obj.children_recursive)`.
- **Volume fog + DOF bokeh artifacts on near-camera overlays:** putting a camera-parented flash/fade plane at `z = -0.20` inside a volumetric fog domain under shallow DOF (`f/2.8–4`) produces circular bokeh dots and mottled grain across the fade. **Fix:** place the overlay at `z = -0.07`, fade fog volume density and nearby bright point lights to `0` immediately after the flash peak, and disable glossy/transmission ray visibility on close point lights where needed.
- **Dense instanced foliage camera clearance:** wide random jitter (`±1.1 m`) on instanced leaf clusters in narrow corridors can bury the POV camera inside solid dark polygons. Keep a strict collision-free corridor width around the camera path and check every beat still.
- **Ballistic debris & overhead creature framing:**
  - If explosion chunks all launch at once, they fly past the camera before the hero hold frame — **stagger release times** so chunks stay visibly mid-air flanking the hero subject.
  - Overhead flying creatures viewed dead-center from underneath read flat; **bank ~55° diagonally ahead** so wingspan, head, and riders read cleanly in silhouette.
- **Mandatory local self-debug loop BEFORE any Colab spend:**
  1. Render all key beats (~20 frames) + 1 frame inside every transition (~4 frames) locally at `960×540`, `16–24` samples (through the machine's GPU slot guard — never render the full film locally).
  2. **Open and visually inspect every single still yourself**, recording a 1-line pass/fail verdict per beat in `out_test/DEBUG_LOG.md`.
  3. Fix and re-render only failing beats (typically 3–4 passes until all 24/24 pass).
  4. Never spend Colab units until every beat reads cleanly at phone size.

---

## 3. Narration & Procedural NumPy Audio

- **Narration:** ElevenLabs stock premade voice via fal (`fal-ai/elevenlabs/tts/eleven-v3`, stability `0.5`), generated one file per scene. Silence-trim at `-45 dB`, resample to `48 kHz` mono WAV. If a clip runs slightly past its scene boundary, apply `ffmpeg` `atempo` up to `1.08` (never rewrite locked words). Verify every clip with local Whisper transcription + RMS/peak check, and emit an `.srt` file.
- **Procedural stereo bed (`48 kHz` 16-bit PCM, exact `duration × 48000` samples):** synthesize wind, crowd formants, impacts, footfalls, algorithmic hall reverb, dynamic low-pass muffle filters (for covered-lens POV beats), and transition risers/whooshes directly from `compute_motion_data()`.
- **Mix & master:** duck bed `~9 dB` under narration via RMS envelope (`80 ms` attack, `350 ms` release), master with two-pass `ffmpeg loudnorm` to `-14.0 LUFS` integrated / `<= -1.0 dBTP` true peak (`-1.50 dBTP` verified).

---

## 4. Google Colab GPU Rendering Playbook

### Isolation, safety & GPU selection
- **Isolate CLI state:** pass `--config <project>/colab/state.json` before every `colab` subcommand, and wrap all calls in a guard script (`colab_safe.py`) that:
  - refuses any session-targeted command unless the session name starts with your project prefix (never touch other jobs' sessions),
  - enforces an explicit GPU allowlist (e.g. `G4` / `L4` only; never `T4` if shared with other pools, never `A100`/`H100` for cost control),
  - blocks interactive subcommands (`drivemount`, `auth`, `repl`).
- **Benchmark before scaling:** allocate 1 VM, install OS libs (`libxi6 libxkbcommon0 libsm6 libxrender1 libgl1 libegl1 xz-utils`) + exact-version official `blender-5.2.0-linux-x64.tar.xz` from `download.blender.org`, verify `OPTIX` via Blender Cycles probe, and render **4 confirmation frames** (one per scene) at full `1920×1080`, `48` samples.
  - Download and visually inspect all 4 stills.
  - Compute steady-state `s/frame` **ignoring frame 1** (which includes one-time OptiX kernel compile + BVH build; e.g. `f120 = 148.25s`, steady-state mean across `f530/f935/f1340 = 11.16s/f` on L4).
  - Read live rate from `colab usage` (`1.94 units/hr` per L4) and project:
    `units = N_frames × steady_s_per_frame / 3600 × rate_per_vm × 1.12`.
  - Proceed only if projected spend is within your cap (e.g. `<= 85` units; our L4 projection was `9.70` units, actual `12.84` units).
- **Parallelism:** spin up additional VMs of the same GPU (`-a`, `-b`, ...) with disjoint `frames_todo.txt` ranges (`1..720` and `721..1440`) so zero frames duplicate. Note: Colab enforced a **2-L4 concurrent cap** (`412 Precondition Failed` on a 3rd L4).

### Critical Colab CLI failure modes & fixes
1. **`ReadTimeout (read timeout=120)` and `502 Bad Gateway` on `/tun/m/assign`:**
   - `google-colab-cli` defaults to a `120 s` HTTP read timeout with `3` retries (`~552 s` wall time), cutting off slow GPU provisioning before the server responds.
   - **Fix:** set `COLAB_CLI_REQUEST_TIMEOUT=300` and `COLAB_CLI_ASSIGN_RETRIES=1` (built-in env vars in `colab_cli/client.py`) with a `>= 700 s` outer timeout.
   - If preferred `G4` repeatedly times out / 502s, switch to `L4` (alternating every 5 min until allocated rather than giving up early).
2. **Orphan VM allocated despite CLI `502` (CRITICAL):**
   - Colab's backend can finish provisioning a billable VM **even when the HTTP POST returns `502 Bad Gateway` to the CLI**, leaving an unattached `[?]` orphan burning compute units!
   - **Fix:** snapshot server endpoints via `client.list_assignments()` **before** `colab new`, and immediately run `colab usage` + `colab sessions` **after** every failed `colab new`. If exactly one new endpoint of your requested GPU appeared (`after - before`), attach it into your isolated `state.json` using `colab_cli`'s `StateStore.add(SessionState(...))` instead of leaking it or spawning another VM.
3. **HTTP-first chunk polling (NEVER let `colab exec` websocket block downloads):**
   - Remote worker (`worker.py`, launched detached via `subprocess.Popen(..., start_new_session=True)`) renders 24-frame chunks, writes `heartbeat.json` every frame, packs `chunk_<first>_<last>_<ts>.tar` + `.done`, and deletes local PNGs after packing.
   - Under heavy Blender CPU/GPU load, `colab exec` (Jupyter websocket) periodically hangs and times out at `90 s`, even while the worker is healthy and packing chunks.
   - **Fix:** poll in pure HTTP first:
     1. `colab ls /content/<dir>/chunks -s <session>` (~1s HTTP) to find `*.done` markers.
     2. `colab download /content/<dir>/heartbeat.json` (~1s HTTP) for live progress/SPF.
     3. `colab download` each `.tar`, extract into local `out_frames/` via atomic `.tmp` rename after Pillow `verify()` + size `>= 10 KB` + exact `(1920, 1080)` check, then `colab rm` the remote `.tar` and `.done`.
     4. Run a lightweight `colab exec` keepalive **last** with a short timeout (`25 s`, non-fatal on timeout) so websocket latency never blocks chunk pulls.
4. **Harness-safe 5-minute polling (`--once` + scheduler):**
   - Long-running shell daemons launched inside agent tool calls can be auto-canceled by the harness after ~12 minutes.
   - **Fix:** give `poll.py` a `--once` flag + `--sessions auto` (reads open project sessions from `budget.json`) and drive it via a recurring 5-minute scheduler/cron (`*/5 * * * *`). Each tick completes cleanly in ~15–60s, updates `STATUS.md` + `progress.json` + `budget.json`, automatically rebalances remaining missing frames across all live workers when any worker goes `idle`, recovers preempted VMs (`-r1`, `-r2`, ... with zero lost frames), and stops all project VMs immediately on `1440 / 1440` verification.
5. **Dual budget guard:**
   - Compute own spend two ways every tick and enforce the larger:
     - **Method A:** sum over all own sessions of `(end_or_now - start) / 3600 × measured_rate`.
     - **Method B:** `(start_balance - current_balance) - baseline_other_burn × hours_elapsed`.
   - Enforce a stop-new threshold, a hard stop cap, and an account balance floor. On completion, stop all project sessions and confirm via `colab sessions` and `colab usage` that `0` own sessions remain.

---

## 5. Mux & Final Verification Gate

```bash
ffmpeg -y -framerate 24 \
  -i out_frames/frame_%04d.png \
  -i out_audio/mix.wav \
  -t 60.000 \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart \
  out_final/film.mp4
```

Verify every item before declaring done:
1. `ffprobe`: exact `60.000 s` (±0.05s), `h264 1920×1080 24/1` with `nb_frames = 1440`, `aac 48000 Hz stereo` at `60.000 s`.
2. `out_frames/`: `1440 / 1440` valid PNGs, none missing, none `< 10 KB`, all decodable.
3. Extract all key-beat + transition spot stills from the **final compressed MP4** (`out_final/spot/`) and **open and visually inspect every one**.
4. Narration audible in the 1s window after each scene start (`~-13` to `-14.5 dBFS`), integrated loudness `-14 LUFS`, true peak `<= -1.0 dBTP`.
5. A/V sync: major explosion/flash peaks in audio within `±2 frames` of visual event frames (`0.27` and `1.11` frames measured).
