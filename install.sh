#!/bin/bash
# Inštalácia / aktualizácia bez upozornenia „neoverený vývojár“ (Gatekeeper).
# Súbor stiahnutý cez curl nedostane značku „stiahnuté z internetu“, appka sa preto otvorí hneď.
#   Rundown Companion:  bash -c "$(curl -fsSL https://raw.githubusercontent.com/s6f8ws6nmf-wq/Rundown-Companion/main/install.sh)"
#   Timecode Logger:    bash -c "$(curl -fsSL https://raw.githubusercontent.com/s6f8ws6nmf-wq/Rundown-Companion/main/install.sh)" _ tc
set -e
case "$(uname -m)" in arm64) A=AppleSilicon ;; *) A=Intel ;; esac
case "${1:-rundown}" in
  tc|tclogger|timecode*) NAME="Timecode Logger"; URL="https://media.githubusercontent.com/media/s6f8ws6nmf-wq/Timecode-Logger/main/download/Timecode-Logger-$A.zip" ;;
  *) NAME="Rundown Companion"; URL="https://github.com/s6f8ws6nmf-wq/Rundown-Companion/releases/latest/download/Rundown-Companion-$A.zip" ;;
esac
DEST=/Applications
[ -w "$DEST" ] || DEST="$HOME/Applications"
mkdir -p "$DEST"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
echo "Sťahujem $NAME ($A)…"
curl -fL --progress-bar -o "$TMP/app.zip" "$URL?t=$(date +%s)"
ditto -x -k "$TMP/app.zip" "$TMP/x"
[ -d "$TMP/x/$NAME.app" ] || { echo "Chyba: stiahnutý balík je neúplný."; exit 1; }
osascript -e "tell application \"$NAME\" to quit" >/dev/null 2>&1 || true
sleep 1
rm -rf "$DEST/$NAME.app"
ditto "$TMP/x/$NAME.app" "$DEST/$NAME.app"
xattr -dr com.apple.quarantine "$DEST/$NAME.app" 2>/dev/null || true
echo "Hotovo: $DEST/$NAME.app"
open "$DEST/$NAME.app"
