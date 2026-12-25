#!/bin/zsh

set -e

cd "$(dirname "$0")"

PORT=4173

if curl --fail --silent "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then
  open "http://127.0.0.1:$PORT/"
  osascript -e 'display notification "Ứng dụng đã chạy tại http://127.0.0.1:4173" with title "CCAR-P Mind Map"' >/dev/null 2>&1 || true
  exit 0
fi

open "http://127.0.0.1:$PORT/" &

python3 -m http.server "$PORT" --bind 127.0.0.1
