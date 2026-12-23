#!/bin/sh
# Serves the app on this computer only and opens it in the browser.
# Usage: ./open.sh [port]    Stop with Ctrl-C.
set -eu
cd "$(dirname "$0")"
port="${1:-8000}"
url="http://localhost:$port"

python3 -m http.server "$port" --bind 127.0.0.1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
trap 'exit 0' INT TERM

sleep 1
if ! kill -0 "$server" 2>/dev/null; then
  echo "Could not start on port $port. If it is in use, try another: ./open.sh 8001" >&2
  exit 1
fi

if command -v open >/dev/null; then open "$url"
elif command -v xdg-open >/dev/null; then xdg-open "$url"
else echo "Open $url in your browser."
fi
wait "$server"
