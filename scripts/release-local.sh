#!/usr/bin/env bash
# Lokálne vydanie na Macu (bez GitHub Actions):
#   scripts/release-local.sh            → Mac (Apple Silicon + Intel): DMG + ZIP
#   scripts/release-local.sh --ios      → + iPhone/iPad .ipa (potrebuje Xcode)
# Predpoklady (raz): Node 20+, `brew install gh xcodegen` (xcodegen len pre --ios), `gh auth login`.
# Vydanie sa vytvorí ako v1.x.y-<commit> a označí ako najnovšie – appka sa z neho aktualizuje rovnako ako z Actions.
# Windows (Setup.exe + ZIP) sa lokálne nedá: tie zostanú z posledného behu Actions.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO="s6f8ws6nmf-wq/Rundown-Companion"
IOS=0; [ "${1:-}" = "--ios" ] && IOS=1
[ "$(uname)" = "Darwin" ] || { echo "Tento skript treba spustiť na Macu."; exit 1; }
command -v node >/dev/null || { echo "Chýba Node (brew install node)."; exit 1; }
command -v gh >/dev/null || { echo "Chýba gh (brew install gh) a prihlásenie: gh auth login"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Najprv: gh auth login"; exit 1; }

git fetch -q origin main
if [ -n "$(git status --porcelain)" ]; then echo "Máš neuložené zmeny – najprv ich commitni."; exit 1; fi
SHA=$(git rev-parse HEAD)
git merge-base --is-ancestor "$SHA" origin/main || { echo "Aktuálny commit nie je na origin/main – najprv git push (alebo git pull)."; exit 1; }
VER=$(node -p "require('./package.json').version")
VJ=$(node -p "require('./version.json').version")
[ "$VER" = "$VJ" ] || { echo "package.json ($VER) a version.json ($VJ) majú rôzne verzie – oprav."; exit 1; }
TAG="v$VER-${SHA:0:7}"
echo "== Rundown Companion $VER ($TAG) =="

npm install --no-audit --no-fund

# cloudflared (zdieľanie cez internet) – ak sa nepodarí stiahnuť, pokračuje sa bez neho
mkdir -p vendor/cloudflared
for pair in "amd64:x64" "arm64:arm64"; do
  s=${pair%%:*}; d=${pair##*:}
  if [ ! -x "vendor/cloudflared/cloudflared-$d" ]; then
    ( curl -fsSL -o /tmp/cf-$d.tgz "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-$s.tgz" \
      && tar xzf /tmp/cf-$d.tgz -C /tmp && mv /tmp/cloudflared "vendor/cloudflared/cloudflared-$d" && chmod +x "vendor/cloudflared/cloudflared-$d" ) || echo "cloudflared ($d) sa nestiahol – zdieľanie cez internet nebude v tejto zostave."
  fi
done

rm -rf dist out stage-*; mkdir -p out
node scripts/pack.js x64,arm64
for pair in "arm64:AppleSilicon" "x64:Intel"; do
  a=${pair%%:*}; n=${pair##*:}
  app="dist/Rundown Companion-darwin-$a/Rundown Companion.app"
  codesign --force --deep -s - "$app"
  st="stage-$a"; rm -rf "$st"; mkdir "$st"; cp -R "$app" "$st/"; ln -s /Applications "$st/Applications"
  hdiutil create -volname "Rundown Companion" -srcfolder "$st" -ov -format UDZO "out/Rundown-Companion-$n-v$VER-b$(node -p "require('./version.json').ios.build").dmg"
  ditto -c -k --keepParent "$app" "out/Rundown-Companion-$n.zip"
  rm -rf "$st"
done

if [ "$IOS" = 1 ]; then
  command -v xcodegen >/dev/null || { echo "Chýba xcodegen (brew install xcodegen)."; exit 1; }
  ( cd ios && xcodegen generate && set -o pipefail && xcodebuild -project RundownCompanion.xcodeproj -scheme RundownCompanion -configuration Release \
      -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath build CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" build | tail -n 20 \
    && rm -rf Payload && mkdir Payload && cp -R build/Build/Products/Release-iphoneos/RundownCompanion.app Payload/ && zip -qry ../out/Rundown-Companion.ipa Payload && rm -rf Payload )
fi

ls -la out
NOTES=$(node -p "require('./version.json').notes")
gh release delete "$TAG" --repo "$REPO" --yes --cleanup-tag 2>/dev/null || true
gh release create "$TAG" --repo "$REPO" --target "$SHA" --title "Rundown Companion $VER (${SHA:0:7})" --notes "$NOTES" --latest out/*
echo "Hotovo: https://github.com/$REPO/releases/tag/$TAG – appky si aktualizáciu ponúknu samy."
