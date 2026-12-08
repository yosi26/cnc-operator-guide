#!/bin/bash
# Builds OperatorGuide-CNC.apk from the site files. Needs: JDK, Android SDK build-tools 34 + platform android-34.
# Usage: ANDROID_HOME=/path/to/sdk ./android/build-apk.sh   (run from the repository root)
set -e
BT="$ANDROID_HOME/build-tools/34.0.0"; AJ="$ANDROID_HOME/platforms/android-34/android.jar"
W=$(mktemp -d); mkdir -p "$W/assets" "$W/obj" "$W/dex"
cp -r index.html css js models "$W/assets/"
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
