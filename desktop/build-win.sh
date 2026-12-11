#!/bin/bash
# Builds the Windows app (zip) from the site files. Run from the repository root. Needs Node.js, Python with Pillow, and internet.
# With internet the app shows the live site, so it needs a rebuild only when desktop/main.js changes.
set -e
W=$(mktemp -d); cp desktop/package.json desktop/main.js "$W/"; cp android/res/mipmap-xxhdpi/ic_launcher.png "$W/icon.png"
mkdir -p "$W/site"; cp -r index.html css js "$W/site/"   # offline fallback copy; models are fetched once and kept
sed -i '/window.APK_URL/d;/window.WIN_URL/d' "$W/site/index.html"   # no download buttons inside the app itself
python3 -c "from PIL import Image;Image.open('$W/icon.png').save('$W/icon.ico',sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])"
(cd "$W" && npx --yes @electron/packager@18 . OperatorGuide-CNC --platform=win32 --arch=x64 --electron-version=33.2.1 --out=out --overwrite --asar=false --ignore='icon\.ico$')
D="$W/out/OperatorGuide-CNC-win32-x64"
# icon and file details (works on Linux without wine)
npx --yes resedit-cli@2 --in "$D/OperatorGuide-CNC.exe" --out "$D/OperatorGuide-CNC.exe" --icon 1,"$W/icon.ico" \
  --product-name "Operator Guide CNC" --file-description "Operator Guide CNC" --product-version 2.1.0.0 --file-version 2.1.0.0
find "$D/locales" -name "*.pak" ! -name "en-US.pak" ! -name "he.pak" -delete; rm -f "$D/LICENSES.chromium.html"
rm -f OperatorGuide-CNC-Windows.zip; (cd "$W/out" && zip -qr -9 "$OLDPWD/OperatorGuide-CNC-Windows.zip" OperatorGuide-CNC-win32-x64)
echo "built OperatorGuide-CNC-Windows.zip"
