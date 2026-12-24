#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! command -v ffmpeg >/dev/null; then
  echo "Daybreak needs Node.js 24+ and FFmpeg. See README.md."
  exit 1
fi
if [[ ! -d node_modules ]]; then npm ci || exit 1; fi
url=http://127.0.0.1:5197/
if curl --silent --max-time 2 "$url" | grep -q '<title>Daybreak'; then
  open "$url"
  exit 0
fi
( for n in {1..50}; do
    sleep 0.3
    if curl --silent --max-time 1 "$url" | grep -q '<title>Daybreak'; then open "$url"; break; fi
  done ) &
npm run dev
