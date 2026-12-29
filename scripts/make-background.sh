#!/usr/bin/env bash
# Prepare a looping video as the home page background.
#   npm run background -- path/to/video.mp4
# Every frame is stored as a keyframe, so the page can jump to any moment
# instantly while you scroll. The first frame is saved as a still fallback.
set -euo pipefail
in="${1:?Usage: npm run background -- path/to/video.mp4}"
out="$(cd "$(dirname "$0")/.." && pwd)/src/assets/video"
mkdir -p "$out"
ffmpeg -v error -y -i "$in" -an -vf "scale=1280:-2" -c:v libx264 -preset slow \
  -crf "${CRF:-27}" -g 1 -bf 0 -aq-mode 3 -pix_fmt yuv420p -movflags +faststart "$out/background.mp4"
ffmpeg -v error -y -i "$in" -frames:v 1 -vf "scale=1280:-2" -q:v 4 "$out/background.jpg"
ls -lh "$out"
