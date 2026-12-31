#!/bin/bash
# بيركّب منبه المسألة (كود كوتلن أصلي) على مشروع أندرويد المولّد من expo prebuild.
set -e
cd "$(dirname "$0")"
SRC="native-alarm"
DEST="android/app/src/main/java/com/mansitk/app/alarm"
mkdir -p "$DEST"
cp "$SRC"/*.kt "$DEST"/

python3 - <<'PY'
import re, pathlib
man = pathlib.Path('android/app/src/main/AndroidManifest.xml')
s = man.read_text()

if 'USE_FULL_SCREEN_INTENT' not in s:
    anchor = '<uses-permission android:name="android.permission.INTERNET"/>'
    s = s.replace(anchor, anchor + '\n  <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT"/>', 1)

if 'alarm.AlarmReceiver' not in s:
    entry = '''
    <receiver android:name=".alarm.AlarmReceiver" android:exported="false">
      <intent-filter>
        <action android:name="com.mansitk.app.alarm.RING" />
      </intent-filter>
    </receiver>
    <activity
      android:name=".alarm.AlarmActivity"
      android:exported="false"
      android:showWhenLocked="true"
      android:turnScreenOn="true"
      android:launchMode="singleInstance"
      android:excludeFromRecents="true"
      android:theme="@android:style/Theme.Black.NoTitleBar" />
'''
    s = s.replace('</application>', entry + '</application>', 1)

man.write_text(s)

app = pathlib.Path('android/app/src/main/java/com/mansitk/app/MainApplication.kt')
t = app.read_text()
if 'AlarmPackage' not in t:
    t = t.replace('import com.facebook.react.ReactPackage',
                  'import com.facebook.react.ReactPackage\nimport com.mansitk.app.alarm.AlarmPackage', 1)
    t = t.replace('PackageList(this).packages.apply {',
                  'PackageList(this).packages.apply {\n          add(AlarmPackage())', 1)
    app.write_text(t)
print("alarm module wired")
PY
echo "alarm applied"
