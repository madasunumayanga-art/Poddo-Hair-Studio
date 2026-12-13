#!/usr/bin/env bash
cd "$1" && export NODE_PATH=/home/user/artemnovitckii/claude-animation-skills/kit/node_modules && WORKERS=4 bash /home/user/artemnovitckii/claude-animation-skills/skills/stick-figure/engine/make.sh . > build.log 2>&1; rm -rf seg silent.mp4; tail -2 build.log
