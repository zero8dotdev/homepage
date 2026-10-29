# live.dehradun.website — a rooftop webcam of Dehradun

The real project this session converged on. The user has a rooftop view overlooking Dehradun
and owns `dehradun.website`. Idea: a rooftop camera, streamed live at `live.dehradun.website`.
**Nothing has been built yet** — this is the design discussion in full, so it can be picked up
without re-deriving it.

## Baseline architecture

```
Rooftop camera (RTMPS/SRT push)
        │
        ▼
Cloudflare Stream Live input   ← ingest + auto ABR transcode, free
        │
        ▼
live.dehradun.website          ← page embedding Stream's player, pointed at the playback UID
```

### Camera-side options considered

1. **Raspberry Pi + camera module**, ffmpeg pushing SRT — full control (bitrate, overlays,
   day/night exposure handling), SRT tolerates a flaky home upload link better than plain RTMP
   (built-in packet-loss retransmission). More setup burden: something has to keep the Pi
   powered and networked on/near the roof.
2. **An outdoor IP camera with RTMP push support** — many budget PoE/WiFi cameras support
   pushing to a custom RTMP URL under their "live streaming" settings. Less setup, less
   control.

Not yet decided which. (A clarifying question about this was asked and the user redirected
the conversation before answering it — still open.)

### Verified Cloudflare Stream pricing (checked live, current as of this session)

Stream bills on exactly two dimensions, nothing else:

- **Minutes of video stored**: $5 per 1,000 minutes. Purchased in that increment.
- **Minutes of video delivered**: $1 per 1,000 minutes (i.e. per viewer-minute watched).
- Ingest and encoding are **always free**.

Critically, recording is **opt-in per live input** — the `recording.mode` field on a live
input is `"off"` by default via the API's create-input schema, and setting it to `"off"`
explicitly prevents any recording (confirmed against the Cloudflare Stream Live API docs).
Set `mode: "off"` and a 24/7 broadcast costs **$0 in storage**, so a live source running
continuously only ever costs money in proportion to actual viewers — a quiet cam with light
traffic runs a few dollars a month or less. (`deleteRecordingAfterDays` is also available if a
bounded rolling DVR/rewind is wanted instead of no recording at all.)

### A privacy note, not a blocker

Frame the shot to avoid pointing directly into neighbors' windows — ordinary courtesy for a
public rooftop cam, not a technical or legal issue.

## Why not just DIY the whole thing on R2? (the pushback, and the real math)

The user's instinct — "we already have the R2 zero-egress trick, why pay for Stream Live at
all, why not push the ABR Lab pipeline's output straight to R2?" — is reasonable and worth
taking seriously. The honest answer turned out to be economic and operational, not
philosophical:

**R2's free advantage is on egress. A continuous live pipeline's cost is on writes.**

A DIY pipeline means ffmpeg on the Pi continuously rolling out new HLS segments and rewriting
playlists — every one of those is a **Class A operation** (write/PUT) on R2, which is *not*
the free dimension. Back-of-envelope at 4s segments, 4 renditions:

- 4 segment writes + 4 playlist rewrites every 4s ≈ 2 ops/sec
- ≈ 172,800 ops/day ≈ **~5.2M ops/month**
- Free tier is 1M Class A ops/month → paying for ~4.2M extra × $4.50/million ≈ **~$19/month**,
  accruing whether or not anyone is actually watching.

Compare to Stream Live with recording off: $0 storage, $1/1,000 *viewer*-minutes delivered —
cost scales with actual audience, not with uptime. That's the opposite shape from the R2
write-cost, which is flat regardless of viewership.

**Reliability is the other real cost.** R2 is object storage, not a live-streaming pipeline —
DIY means re-solving, by hand, problems Cloudflare's ingest pipeline already solves:

- Race conditions between the sliding-window delete and a slow upload (player requests segment
  N, was it finished uploading yet? was it deleted already?).
- No free "camera offline" signal — Stream Live exposes live-input status via API; DIY needs
  this built from scratch.

**Where R2 genuinely wins in this project:** a side feature, not the live leg — periodic
snapshot stills + a nightly stitched timelapse video. Few, large writes, many reads: exactly
R2's intended shape, and cheap.

**Conclusion reached in-session:** Stream Live for the always-on live feed, R2 for the
timelapse archive.

## The refinement that changes the calculus: viewer-gated writes

The user's counter-proposal: don't write to R2 continuously — only write while at least one
viewer is present. Trigger the Pi when a viewer's page loads, hold them on an engagement
screen for a few seconds, then start playback. This directly neutralizes the ops-cost
objection above, since writes now only happen during actual viewing sessions rather than
24/7.

### Recommended shape

- **Don't gate the camera or the local encode — gate the R2 upload step.** Keep ffmpeg
  capturing and locally encoding continuously; that's free (local CPU/disk, no R2 cost).
  Powering the camera itself down between viewers would add a cold-start/auto-exposure-settling
  penalty (roughly 0.5–3s on an outdoor scene) for no actual savings, since R2 billing — the
  thing being optimized — is untouched by whether the camera is capturing or not.
- **Signal via a Durable Object holding a persistent WebSocket to the Pi**, not polling. The DO
  tracks viewer presence (via each viewer's page connecting to it) and pushes a "start"/"stop"
  message to the Pi over the already-open socket the moment the count crosses 0↔1. Near-instant
  (tens to a couple hundred ms), no poll-interval delay.
- **Cooldown before stopping**: ~30–60s of no viewers before sending "stop," so a page refresh
  or tab-switch doesn't cause start/stop thrashing (which would quietly reintroduce bursty
  ops-cost spikes).
- **A second viewer arriving while already warm pays none of the startup cost** — the DO just
  sees 1→2 and does nothing; they join the already-publishing stream instantly. The cold-start
  cost is paid once per viewing *session* (0→1 transition), not per viewer.

### Latency estimate, first viewer to playback

| Step | Time |
|---|---|
| Viewer's page → DO → WebSocket push to Pi | ~0.1–0.3s |
| Pi already encoding — wait for the current segment to close | 0–4s (avg ~2s, at 4s segments) |
| Upload that segment to R2 | ~0.5–2s (segment is a few hundred KB–2MB; depends on actual home upload speed) |
| A second segment needs to finish recording for a safe player buffer | +4s (segments record in real time — can't be rushed) |
| Player fetches manifest + segments, starts playback | ~0.5–1.5s |

**Total: roughly 5–8 seconds** to start on one buffered segment, **8–12 seconds** for two
(smoother, less rebuffer risk). Comfortably covered by a few-second "tuning in to the
rooftop…" holding screen — showing the last cached snapshot thumbnail during the wait would
mask it nicely.

**The knob that shrinks this further:** segment duration. 4s → 2s roughly halves the
"wait for next boundary" and "second segment" steps, pushing total latency toward ~4–6s. This
was a bad trade in the always-on design (more segments = more R2 ops running 24/7 for nothing)
but is a much better one now that writes are viewer-gated — more ops per second, but only
while someone's there to justify them.

## Open questions (not yet answered in-session)

- Camera hardware: Pi + module vs. a direct-RTMP IP camera — still undecided.
- Whether `dehradun.website` DNS is already on Cloudflare (needed to create Stream live inputs
  / wire the Worker + Durable Object under that account) — not yet confirmed.
- Home upload bandwidth in Dehradun — assumed "typical broadband," not measured; affects the
  segment-upload leg of the latency table above.

## Status

Pure design discussion. Nothing built, no Cloudflare resources created, no DNS changed.
