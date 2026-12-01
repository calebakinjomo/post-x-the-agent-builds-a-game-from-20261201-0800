#!/bin/sh
# Assemble neon-snake-one-prompt.mp4 from the rendered segments.
# Run from this directory after capture.mjs / capture-gameplay.mjs have run:
#   s1/f00..f09.png  (hook, 0.4s each)
#   s2/f01..f10.png  (agent working, 1.0s each)
#   s3/*.webm        (real gameplay, Playwright recording)
#   shot4.mp4        (end card; see endcard.sh in the build notes)
# Requires ffmpeg 8.x. Output: ../neon-snake-one-prompt.mp4 (not committed).
set -e
F=ffmpeg
$F -y -v error -framerate 2.5 -i s1/f%02d.png -vf scale=1080:1920,format=yuv420p -r 30 -c:v libx264 -preset medium -crf 20 shot1.mp4
$F -y -v error -framerate 1 -i s2/f%02d.png -vf scale=1080:1920,format=yuv420p -r 30 -c:v libx264 -preset medium -crf 20 shot2.mp4
$F -y -v error -i s3/*.webm -vf fps=30,scale=1080:1920,format=yuv420p -c:v libx264 -preset medium -crf 20 shot3.mp4
$F -y -v error -i shot1.mp4 -i shot2.mp4 -i shot3.mp4 -i shot4.mp4 -f lavfi -t 40 -i anullsrc=r=48000:cl=stereo \
  -filter_complex "[0:v][1:v][2:v][3:v]concat=n=4:v=1:a=0[v]" -map "[v]" -map 4:a \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -shortest \
  neon-snake-one-prompt.mp4
