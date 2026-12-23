#!/bin/bash
# 展場啟動檔（Mac，線上版）：直接開 GitHub 上的門市模式，全螢幕、不跳列印對話框。收據會直接送到系統預設印表機。
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --kiosk --kiosk-printing --no-first-run --user-data-dir="$HOME/.copyco-kiosk" "https://copyco-official.github.io/store/"
