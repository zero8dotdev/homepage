# "ABR Lab" — a video-streaming-internals education project on Cloudflare

Prompted by the zero8.dev services copy: "Video and streaming infrastructure — HLS, adaptive
bitrate, player internals, and delivery for live and on-demand video. Best for: startup time
and rebuffering problems, player and ABR ladder decisions." What project would actually take a
developer to that depth, rather than just wrapping Cloudflare Stream (which hides all of it)?

## The core framing

Most "learn video streaming on Cloudflare" projects wrap Cloudflare Stream and stop — but
Stream's whole job is to hide the ABR ladder, manifest mechanics, and player internals. If the
goal is depth, the project has to build those primitives from Cloudflare's lower-level pieces
(R2 + Workers + Analytics Engine), and only bring in Stream/Realtime later as a comparison,
not the foundation.

## Phase 1 — Packaging & delivery fundamentals

- Encode one source video into a real ABR ladder with ffmpeg: 240p/400k, 480p/1000k,
  720p/2500k, 1080p/5000k. CMAF/fMP4 segments, GOP-aligned keyframes matching segment
  duration.
- Deliberately mismatch a keyframe interval on one rendition first, and watch playback stall
  on switch — that failure teaches ladder design faster than an explainer would.
- Host segments on R2 (egress-free), serve via a Worker with correct cache-control: immutable
  long-cache for VOD segments, short/no-cache for mutable live playlists.

The working encoder script for this phase is at [`scripts/encode-abr.sh`](./scripts/encode-abr.sh).
It takes one input file and produces a 4-rung ladder + `master.m3u8` in CMAF/fMP4.

Key parameters and why they matter (this is the actual "depth" of Phase 1):

- **`-g 60 -keyint_min 60 -sc_threshold 0`** — forces a keyframe every 60 frames (2s at 30fps)
  on every rendition, at the exact same timestamp, and disables ffmpeg's automatic scene-cut
  keyframes (which would otherwise land at different points per rendition). Skip this and
  switching renditions mid-playback stutters or freezes — the player can only cut to a new
  rendition at a keyframe boundary, and if the renditions' keyframes don't line up, there's
  nowhere clean to switch.
- **`-hls_time 2`** matches the GOP exactly (GOP ÷ fps = segment duration). Segment length is
  also a latency/overhead tradeoff: shorter segments react to bandwidth changes faster but add
  more HTTP/playlist overhead; longer segments are more efficient but sluggish to react.
  2–6s is the usual production range.
- **`nal-hrd=cbr` + matched `maxrate`/`bufsize`** — true constant bitrate, not just an average.
  Without it a rendition can spike well above its declared bitrate on complex scenes, which
  breaks a throughput-based ABR estimate (Phase 2) since it silently used more bandwidth than
  the ladder advertised.
- **`hls_segment_type fmp4`** — CMAF fragments instead of old-style `.ts`. Lets the same
  segment files serve HLS and DASH, and matches what modern players (hls.js, Safari native)
  expect.
- **The ladder itself** — each rung should be a genuine step up in both resolution and
  bitrate; too-close rungs waste encode time for no visible ABR benefit, too-sparse rungs make
  switches visually jarring.

## Phase 2 — Player internals (the core of it)

- Build a minimal player on raw Media Source Extensions, or run hls.js with its built-in ABR
  disabled.
- Implement two ABR heuristics from scratch: throughput-based (estimate bandwidth from segment
  download time) and buffer-based (BOLA-style, switch on buffer occupancy). Throttle bandwidth
  via a Worker that rate-limits specific segments to simulate real network conditions, and
  watch the two heuristics disagree.
- Tune startup time explicitly: start at the lowest rendition and step up, vs. guess-and-correct
  — measure the actual difference.

## Phase 3 — Real QoE instrumentation

- Beacon startup time, rebuffer count/duration, and bitrate-switch events to a Worker →
  Analytics Engine.
- Build a small dashboard: p50/p95 startup time, rebuffer ratio, bitrate distribution. A/B the
  two ABR heuristics against real numbers instead of guessing.

## Stretch — live and access control

- Compare standard HLS latency against Cloudflare Realtime (WebRTC) for sub-second delivery,
  and see what that tradeoff actually costs in complexity.
- Have a Worker rewrite the manifest per-request for signed/entitled playback — the access
  control problem every real platform eventually hits.

## Status

Design discussion only. `scripts/encode-abr.sh` is written and runnable but untested against a
real source file in this session.
