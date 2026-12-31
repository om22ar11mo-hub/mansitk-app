#!/bin/bash
# بناء APK الإصدار. القيم دي (الذاكرة/التوازي) هي اللي عدّت على الجهاز الصغير:
# 2GB RAM / 1 CPU. من غيرها الـGradle daemon بيتقتل في نص البناء.
set -e
APP_DIR="${APP_DIR:-/tmp/build/app}"
JDK="${JDK:-/tmp/build/jdk17}"
SDK="${SDK:-/tmp/build/sdk}"
LOG="${LOG:-/tmp/build/build.log}"

cd "$APP_DIR/android"
export JAVA_HOME="$JDK"
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME="$SDK"
export ANDROID_SDK_ROOT="$SDK"
export CMAKE_BUILD_PARALLEL_LEVEL=1
export MANSITK_KEYSTORE="${MANSITK_KEYSTORE:-/workspace/mansitk-app-keys/mansitk-release.jks}"
export MANSITK_KEYSTORE_PASSWORD="${MANSITK_KEYSTORE_PASSWORD:-$(cat /workspace/mansitk-app-keys/keystore-password.txt)}"

./gradlew assembleRelease \
  --no-daemon --console=plain --max-workers=1 \
  -PreactNativeArchitectures=arm64-v8a \
  -x lintVitalAnalyzeRelease -x lintVitalRelease \
  > "$LOG" 2>&1
echo "EXIT=$?" >> "$LOG"
tail -3 "$LOG"
ls -l app/build/outputs/apk/release/app-release.apk

# نسخة الكود على GitHub بعد كل بناء (رسالة الكوميت فيها رقم الإصدار)
bash "$(dirname "$0")/push-build.sh" || echo "push skipped"
