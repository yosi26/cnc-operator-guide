#!/bin/bash
# Builds the Windows app (zip) from the site files. Run from the repository root. Needs Node.js and internet.
set -e
W=$(mktemp -d); cp desktop/package.json desktop/main.js "$W/"; cp android/res/mipmap-xxhdpi/ic_launcher.png "$W/icon.png"
mkdir -p "$W/site"; cp -r index.html css js "$W/site/"   # models are fetched once from the live site and kept
sed -i '/window.APK_URL/d;/window.WIN_URL/d' "$W/site/index.html"   # no download buttons inside the app itself
python3 -c "from PIL import Image;Image.open('$W/icon.png').save('$W/icon.ico',sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])"
(cd "$W" && npx --yes @electron/packager@18 . OperatorGuide-CNC --platform=win32 --arch=x64 --electron-version=33.2.1 --icon=icon.ico --out=out --overwrite --asar=false \
  --win32metadata.ProductName="Operator Guide CNC" --win32metadata.FileDescription="Operator Guide CNC")
D="$W/out/OperatorGuide-CNC-win32-x64"; find "$D/locales" -name "*.pak" ! -name "en-US.pak" ! -name "he.pak" -delete; rm -f "$D/LICENSES.chromium.html"
rm -f OperatorGuide-CNC-Windows.zip; (cd "$W/out" && zip -qr -9 "$OLDPWD/OperatorGuide-CNC-Windows.zip" OperatorGuide-CNC-win32-x64)
echo "built OperatorGuide-CNC-Windows.zip"
