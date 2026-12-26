#!/bin/bash
# 展場啟動檔（Mac）：開本機網站，並以全螢幕、不跳列印對話框的方式開啟 Chrome。收據會直接送到系統預設印表機。
cd "$(dirname "$0")" || exit 1
PORT=8123
if command -v python3 >/dev/null 2>&1; then python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
else ruby -run -e httpd . -p $PORT -b 127.0.0.1 >/dev/null 2>&1 & fi
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 2
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --kiosk --kiosk-printing --no-first-run --user-data-dir="$HOME/.copyco-kiosk" "http://localhost:$PORT/index.html"
