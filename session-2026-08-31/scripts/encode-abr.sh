#!/usr/bin/env bash
# encode-abr.sh <input.mp4> <output-dir>
# Produces a 4-rung ABR ladder as CMAF/fMP4 HLS, GOP-aligned so switching is clean.
set -euo pipefail
IN="$1"
OUT="${2:-./hls}"
mkdir -p "$OUT"

# GOP = 2 seconds at 30fps, closed & fixed, so every rendition has a keyframe
# at the exact same timestamp. This is the single most important line here —
# without it, switching renditions mid-segment shows a stutter or a stale frame.
GOP=60
SEG_TIME=2

ffmpeg -i "$IN" \
  -filter_complex "
    [0:v]split=4[v1][v2][v3][v4];
    [v1]scale=w=426:h=240[v1out];
    [v2]scale=w=854:h=480[v2out];
    [v3]scale=w=1280:h=720[v3out];
    [v4]scale=w=1920:h=1080[v4out]
  " \
  -map "[v1out]" -c:v:0 libx264 -x264-params "nal-hrd=cbr:force-cfr=1" \
    -b:v:0 400k  -maxrate:v:0 400k  -bufsize:v:0 800k  \
    -g:v:0 $GOP -keyint_min:v:0 $GOP -sc_threshold:v:0 0 -preset veryfast \
  -map "[v2out]" -c:v:1 libx264 -x264-params "nal-hrd=cbr:force-cfr=1" \
    -b:v:1 1000k -maxrate:v:1 1000k -bufsize:v:1 2000k \
    -g:v:1 $GOP -keyint_min:v:1 $GOP -sc_threshold:v:1 0 -preset veryfast \
  -map "[v3out]" -c:v:2 libx264 -x264-params "nal-hrd=cbr:force-cfr=1" \
    -b:v:2 2500k -maxrate:v:2 2500k -bufsize:v:2 5000k \
    -g:v:2 $GOP -keyint_min:v:2 $GOP -sc_threshold:v:2 0 -preset veryfast \
  -map "[v4out]" -c:v:3 libx264 -x264-params "nal-hrd=cbr:force-cfr=1" \
    -b:v:3 5000k -maxrate:v:3 5000k -bufsize:v:3 10000k \
    -g:v:3 $GOP -keyint_min:v:3 $GOP -sc_threshold:v:3 0 -preset veryfast \
  -map a:0 -c:a:0 aac -b:a:0 96k  -ac 2 \
  -map a:0 -c:a:1 aac -b:a:1 96k  -ac 2 \
  -map a:0 -c:a:2 aac -b:a:2 128k -ac 2 \
  -map a:0 -c:a:3 aac -b:a:3 192k -ac 2 \
  -f hls \
  -hls_time $SEG_TIME \
  -hls_playlist_type vod \
  -hls_segment_type fmp4 \
  -hls_fmp4_init_filename "init_%v.mp4" \
  -hls_segment_filename "$OUT/seg_%v_%03d.m4s" \
  -master_pl_name "master.m3u8" \
  -var_stream_map "v:0,a:0,name:240p v:1,a:1,name:480p v:2,a:2,name:720p v:3,a:3,name:1080p" \
  "$OUT/stream_%v.m3u8"

echo "Done. Ladder + master.m3u8 in $OUT/"
