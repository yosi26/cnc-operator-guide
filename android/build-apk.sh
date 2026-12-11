#!/bin/bash
# Builds OperatorGuide-CNC.apk. Needs: JDK, Android SDK build-tools and a platform (34 or newer).
# The app loads the live site when online and keeps each file on the phone; the APK bundles only the pages
# (no 3D models), as the fallback for a first run without internet.
# Usage: ANDROID_HOME=/path/to/sdk ./android/build-apk.sh   (run from the repository root)
set -e
BT="$ANDROID_HOME/build-tools/$(ls "$ANDROID_HOME/build-tools" | sort -V | tail -1)"
AJ="$ANDROID_HOME/platforms/$(ls "$ANDROID_HOME/platforms" | sort -V | tail -1)/android.jar"
W=$(mktemp -d); mkdir -p "$W/assets" "$W/obj" "$W/dex"
cp -r index.html css js "$W/assets/"
sed -i '/window.APK_URL/d' "$W/assets/index.html"   # no download button inside the app itself
"$BT/aapt2" compile --dir android/res -o "$W/res.zip"
"$BT/aapt2" link -o "$W/base.apk" -I "$AJ" --manifest android/AndroidManifest.xml -A "$W/assets" --min-sdk-version 23 --target-sdk-version 34 -0 glb -0 png -0 webp "$W/res.zip"
javac -source 8 -target 8 -nowarn -cp "$AJ" -d "$W/obj" android/src/app/opguide/cnc/*.java
"$BT/d8" --release --lib "$AJ" --min-api 23 --output "$W/dex" $(find "$W/obj" -name "*.class")
(cd "$W/dex" && zip -q ../base.apk classes.dex)
"$BT/zipalign" -p -f 4 "$W/base.apk" "$W/aligned.apk"
# Signing key is NOT in this repository. Keep your own keystore private and reuse it for every release.
KS="${KEYSTORE:-$HOME/opguide-key.jks}"; KP="${KEYSTORE_PASS:?set KEYSTORE_PASS}"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass "$KP" -keypass "$KP" -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Operator Guide"
"$BT/apksigner" sign --ks "$KS" --ks-pass "pass:$KP" --key-pass "pass:$KP" --out OperatorGuide-CNC.apk "$W/aligned.apk"
"$BT/apksigner" verify OperatorGuide-CNC.apk && echo "built OperatorGuide-CNC.apk"
