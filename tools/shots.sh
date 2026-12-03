#!/bin/sh
# Renders the six Devpost gallery images (1500x1000) into devpost-images/.
set -e
cd "$(dirname "$0")/.."
npm run build >/dev/null
cp tools/shots.html dist/client/shots.html
PORT=5183 node --experimental-strip-types --no-warnings tools/mock-server.ts & PID=$!
trap 'kill $PID' EXIT
sleep 1
mkdir -p devpost-images
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for n in 1 2 3 4 5 6; do
  "$CHROME" --headless=new --hide-scrollbars --window-size=1500,1000 --virtual-time-budget=30000 \
    --screenshot="$PWD/devpost-images/$n.png" "http://localhost:5183/shots.html?shot=$n" 2>/dev/null
done
