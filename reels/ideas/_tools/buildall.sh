#!/usr/bin/env bash
cd /home/user/Poddo-Hair-Studio/reels/ideas
for d in "$@"; do ./_tools/build.sh "$d"; done
echo ALLDONE
