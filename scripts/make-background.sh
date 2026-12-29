#!/usr/bin/env bash
# Prepare a looping video as the home page background.
#   npm run background -- path/to/video.mp4
#
# Use a video that contains exactly one loop: the page plays it once from top
# to bottom. For the sharpest result give it a source at least 1440 pixels tall.
#
# Optional settings, written before the command:
#   CROP=4:3   keep only the middle of a wide video, at this shape
#   CRF=25     quality of the large version; lower is sharper but bigger
#
# Every frame is stored as a keyframe, so the page can jump to any moment
# instantly while you scroll. Makes a large version, a small one for phones,
# and a still image of the first frame.
set -euo pipefail
in="${1:?Usage: npm run background -- path/to/video.mp4}"
out="$(cd "$(dirname "$0")/.." && pwd)/src/assets/video"
crf="${CRF:-25}"
crop=""
[ -n "${CROP:-}" ] && crop="crop=trunc(ih*${CROP%:*}/${CROP#*:}/2)*2:ih,"
mkdir -p "$out"

encode() { # height, quality, file
  ffmpeg -v error -y -i "$in" -an -vf "${crop}scale=-2:'min($1,ih)':flags=lanczos" \
    -c:v libx264 -preset slow -crf "$2" -g 1 -bf 0 -aq-mode 3 -pix_fmt yuv420p \
    -movflags +faststart "$out/$3"
}
encode 1440 "$crf" background.mp4 &
large=$!
encode 960 "$((crf + 1))" background-small.mp4 &
small=$!
wait "$large"
wait "$small"
ffmpeg -v error -y -i "$out/background.mp4" -frames:v 1 -q:v 3 "$out/background.jpg"
ls -lh "$out"
