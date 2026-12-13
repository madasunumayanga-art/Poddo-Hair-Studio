#!/usr/bin/env bash
# usage: newreel.sh <folder>  (script.json must already be written in <folder>); makes voice, aligns, prints word times
set -e
D="$1"; KIT=/home/user/artemnovitckii/claude-animation-skills/kit; E=/home/user/artemnovitckii/claude-animation-skills/skills/stick-figure/engine; PY=$KIT/.venv/bin/python
cd "$D"; mkdir -p audio; [ -d web ] || cp -r /home/user/Poddo-Hair-Studio/reels/no-rain/web web
rm -f web/words.js web/warp.js; cp /home/user/Poddo-Hair-Studio/reels/ideas/_tools/audio_generic.py audio.py; echo '{}' > captions.json
"$PY" $E/tools/tts_kokoro.py >/dev/null 2>&1; cp audio/vo_kokoro.wav audio/vo.wav
ffmpeg -v error -y -i audio/vo.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" audio/vo_t.wav && mv audio/vo_t.wav audio/vo.wav
"$PY" $E/tools/align.py audio/vo.wav >/dev/null 2>&1 || true
"$PY" - <<'PY'
import json
ws=json.load(open('audio/words_new.json')); line=None; out=[]
for x in ws:
    if x['line']!=line: line=x['line']; out.append('\n[%s] '%line)
    out.append("%s@%.2f "%(x['w'],x['s']))
print(''.join(out))
PY
