#!/bin/bash
# بيطبّق إعدادات التطبيق على مشروع أندرويد المولّد من expo prebuild.
# لازم يتشغّل بعد كل prebuild، وإلا الاسم والحزمة والتوقيع بيرجعوا للافتراضي.
set -e
cd "$(dirname "$0")/android"

# ١) اسم الحزمة
python3 - <<'PY'
import re
p='app/build.gradle'
s=open(p).read()
s=s.replace("namespace 'com.anonymous.app'","namespace 'com.mansitk.app'")
s=s.replace("applicationId 'com.anonymous.app'","applicationId 'com.mansitk.app'")
if 'signingConfigs {\n        release {' not in s:
    s=s.replace("""    signingConfigs {
        debug {""","""    signingConfigs {
        release {
            storeFile file(System.getenv("MANSITK_KEYSTORE") ?: "/workspace/mansitk-app-keys/mansitk-release.jks")
            storePassword System.getenv("MANSITK_KEYSTORE_PASSWORD") ?: ""
            keyAlias System.getenv("MANSITK_KEY_ALIAS") ?: "mansitk"
            keyPassword System.getenv("MANSITK_KEYSTORE_PASSWORD") ?: ""
        }
        debug {""")
s=re.sub(r"(buildTypes \{\s*debug \{[^}]*\}[^}]*?release \{[^}]*?)signingConfig signingConfigs\.debug",
         r"\1signingConfig signingConfigs.release", s, flags=re.S)
open(p,'w').write(s)
PY

# ٢) كود Kotlin لازم يتبع اسم الحزمة
mkdir -p app/src/main/java/com/mansitk/app
if [ -d app/src/main/java/com/anonymous/app ]; then
  mv app/src/main/java/com/anonymous/app/*.kt app/src/main/java/com/mansitk/app/ 2>/dev/null || true
  rm -rf app/src/main/java/com/anonymous
fi
sed -i 's/com\.anonymous\.app/com.mansitk.app/g' app/src/main/java/com/mansitk/app/*.kt

# ٣) اسم التطبيق على الشاشة
cat > app/src/main/res/values/strings.xml <<'XML'
<resources>
  <string name="app_name">منصتك</string>
  <string name="expo_runtime_version">1.0.2</string>
</resources>
XML

# ٤) إعدادات الذاكرة: الجهاز صغير (2GB/1CPU) والبناء الافتراضي بيموت.
#    القيم دي هي اللي عدّت بناء v16 بعد ٣ محاولات فشلت، متغيّرهاش من غير تجربة.
python3 - <<'PY2'
import re
p='gradle.properties'
s=open(p).read()
def setp(key, val):
    global s
    if re.search(r'^%s=' % re.escape(key), s, flags=re.M):
        s = re.sub(r'^%s=.*' % re.escape(key), '%s=%s' % (key, val), s, flags=re.M)
    else:
        s += '\n%s=%s\n' % (key, val)
setp('org.gradle.jvmargs', '-Xmx900m -XX:MaxMetaspaceSize=320m -XX:+UseSerialGC')
setp('org.gradle.daemon', 'false')
setp('org.gradle.parallel', 'false')
setp('org.gradle.workers.max', '1')
setp('kotlin.daemon.jvmargs', '-Xmx256m')
setp('kotlin.compiler.execution.strategy', 'in-process')
setp('android.enableMinifyInReleaseBuilds', 'false')
setp('android.enableJetifier', 'false')
open(p,'w').write(s)
PY2

# ٥) lint في الـrelease بياكل الذاكرة وبيموّت الـdaemon على الجهاز الصغير
python3 - <<'PY2'
p='app/build.gradle'
s=open(p).read()
if 'checkReleaseBuilds' not in s:
    s=s.replace("android {", "android {\n    lintOptions { checkReleaseBuilds false }", 1)
    open(p,'w').write(s)
PY2

# ٦) صلاحية المنبهات الدقيقة: من غيرها أندرويد ١٢+ بيأجّل إشعارات المنبه
#    ومواقيت الصلاة والمؤقت لحد ما الجهاز يصحى (Doze).
python3 - <<'PY3'
p='app/src/main/AndroidManifest.xml'
s=open(p).read()
need=[('android.permission.SCHEDULE_EXACT_ALARM',''),('android.permission.USE_EXACT_ALARM','')]
anchor='<uses-permission android:name="android.permission.INTERNET"/>'
add=''
for perm,_ in need:
    if perm not in s:
        add+='  <uses-permission android:name="%s"/>\n' % perm
if add:
    s=s.replace(anchor, anchor+'\n'+add.rstrip('\n'),1)
    open(p,'w').write(s)
PY3

# ذاكرة أكبر للتطبيق على الموبايل عشان ملفات الـPDF الكبيرة
grep -q 'android:largeHeap' app/src/main/AndroidManifest.xml || sed -i 's/<application /<application android:largeHeap="true" /' app/src/main/AndroidManifest.xml

# ٧) إعدادات Firebase (FCM): الملف + بلجن جوجل، وإلا التوكن مش هيتولّد
# google-services.json مش في git — بنجيبه من مجلد المفاتيح لو مش موجود في جذر المشروع
if [ ! -f google-services.json ] && [ -f /workspace/mansitk-app-keys/google-services.json ]; then
  cp /workspace/mansitk-app-keys/google-services.json ./google-services.json
fi

if [ -f google-services.json ]; then
  cp google-services.json android/app/google-services.json
fi
python3 - <<'PY4'
import os
# ملاحظة: السكربت واقف جوه مجلد android، فالملفات هنا من غير بادئة android/
p='build.gradle'
if os.path.exists(p):
    s=open(p).read()
    if 'com.google.gms:google-services' not in s:
        s=s.replace("    classpath('com.facebook.react:react-native-gradle-plugin')",
                    "    classpath('com.facebook.react:react-native-gradle-plugin')\n    classpath('com.google.gms:google-services:4.4.2')")
        open(p,'w').write(s)
p2='app/build.gradle'
if os.path.exists(p2):
    s2=open(p2).read()
    if 'com.google.gms.google-services' not in s2:
        open(p2,'w').write(s2.rstrip()+'\n\napply plugin: "com.google.gms.google-services"\n')
PY4

echo "sdk.dir=/tmp/build/sdk" > local.properties
echo "android config applied"
