# HANDOFF — تطبيق منصتك (Android / React Native)

آخر تحديث: 2026-12-31 — النسخة المنشورة **1.0.28 (versionCode 29)**.

## ١) تجهيز البيئة من الصفر

كل حاجة تحت `/tmp` (المساحة في `/workspace` محدودة ~1GB)، والكود نفسه في `/workspace/mansitk-app-src`.

```bash
# Node 22 + npm
node -v   # v22.x

# JDK 17 (Temurin) — لازم 17 بالظبط
mkdir -p /tmp/build && cd /tmp/build
curl -L -o jdk17.tar.gz "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse"
mkdir -p jdk17 && tar -xzf jdk17.tar.gz -C jdk17 --strip-components=1

# Android SDK (cmdline-tools فقط)
mkdir -p /tmp/build/sdk/cmdline-tools && cd /tmp/build/sdk/cmdline-tools
curl -L -o tools.zip "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip"
unzip -q tools.zip && mv cmdline-tools latest
export ANDROID_HOME=/tmp/build/sdk ANDROID_SDK_ROOT=/tmp/build/sdk
yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-36" "build-tools;34.0.0" "ndk;27.1.12297006" "cmake;3.22.1"
```
نسخة SDK موجودة جاهزة على `/workspace/android-sdk` (build-tools 34 + platforms) لو الجهاز لسه فيه الملفات.

## ٢) نسخة البناء والأوامر

```bash
# ١) نسخة العمل (الكود الرسمي هو /workspace/mansitk-app-src)
rm -rf /tmp/build/app && mkdir -p /tmp/build/app
rsync -a --exclude node_modules --exclude android /workspace/mansitk-app-src/ /tmp/build/app/
cd /tmp/build/app && npm install          # أول مرة بس (بياخد وقت)

# ٢) بعد أي تعديل في الكود
rsync -a --delete /workspace/mansitk-app-src/src/ /tmp/build/app/src/
cp /workspace/mansitk-app-src/App.tsx /tmp/build/app/App.tsx
./node_modules/.bin/tsc --noEmit -p tsconfig.json     # لازم يعدي نضيف

# ٣) لو المشروع الأندرويدي مش موجود أو محتاج إعادة توليد
npx expo prebuild --platform android --clean --no-install
bash apply-android-config.sh      # الحزمة + التوقيع + الاسم + الذاكرة + المنبه الدقيق + google-services
bash apply-alarm.sh               # موديول منبه المسألة (كوتلن أصلي) + صلاحياته + المانيفست

# ٤) رقم النسخة (لازم قبل كل بناء)
bash bump-version.sh              # بيزوّد versionCode واسم النسخة في app.json + version.json

# ٥) البناء + التوقيع
export JAVA_HOME=/tmp/build/jdk17
export PATH=$JAVA_HOME/bin:$PATH
export ANDROID_HOME=/tmp/build/sdk ANDROID_SDK_ROOT=/tmp/build/sdk
export MANSITK_KEYSTORE=/workspace/mansitk-app-keys/mansitk-release.jks
export MANSITK_KEYSTORE_PASSWORD=$(cat /workspace/mansitk-app-keys/keystore-password.txt)
export MANSITK_KEY_ALIAS=mansitk
export CMAKE_BUILD_PARALLEL_LEVEL=1
cd /tmp/build/app/android
./gradlew assembleRelease --no-daemon --console=plain --max-workers=1 \
  -PreactNativeArchitectures=arm64-v8a \
  -x lintVitalAnalyzeRelease -x lintVitalRelease
# الناتج: android/app/build/outputs/apk/release/app-release.apk
```
**مهم للذاكرة:** الجهاز ٢ جيجا/معالج واحد. `apply-android-config.sh` بيحط
`org.gradle.jvmargs=-Xmx900m -XX:MaxMetaspaceSize=320m` وdaemon=false وworkers=1.
بأقل من كده Kotlin أو دمج dex بيقعوا بـOutOfMemory. شغّل البناء في الخلفية (`setsid nohup`) وتابعه من اللوج.

## ٣) مفتاح التوقيع

- الملف: `/workspace/mansitk-app-keys/mansitk-release.jks` — alias: `mansitk`.
- **كلمة السر مش في الريبو.** موجودة في: خزنة Instinct باسم «منصتك — Android signing keystore (mansitk-release.jks)»، ونسخة محلية في `/workspace/mansitk-app-keys/keystore-password.txt`.
- نسخة احتياطية خاصة: https://github.com/om22ar11mo-hub/mansitk-app-keys (private، فيه المفتاح + README، من غير كلمة سر).
- بصمة الشهادة SHA-256: `0C:BB:22:84:04:6F:58:B5:74:F0:36:85:90:7E:4D:B4:07:12:B1:01:E1:6F:2C:6D:4B:EB:BE:56:A3:0B:0A:99`.
- لو المفتاح ضاع: مفيش تحديث لأي تليفون مثبّت عليه — لازم حزمة جديدة.

## ٤) النشر والدفع

```bash
python3 /tmp/r2put.py /tmp/mansitk-<ver>.apk     # بيرفع على app/mansitk.apk
curl -sL -o /tmp/check.apk -w '%{http_code} %{size_download}\n' https://www.mansitk.workers.dev/app/mansitk.apk
sha256sum /tmp/check.apk /tmp/mansitk-<ver>.apk  # لازم يتطابقوا
bash push-build.sh                               # كوميت + push على main
```
التوكن: `/workspace/mansitk-app-keys/github-token.txt` (fine-grained، Contents R/W على `mansitk-app` و`mansitk-app-keys`، ينتهي 2027-01-30). `push-build.sh` بيعمل كلون نظيف كل مرة — متستخدمش مجلد متراكم.
`.gitignore` بيمنع `google-services.json` و`*.jks` والتوكنات و`.env` من الدخول للريبو العام.

## ٥) الرندر للمعاينة (من غير جهاز)

مفيش إيموليتور على الجهاز (مفيش `/dev/kvm`). للمعاينة البصرية فيه هارنس في `/tmp/webharness`:
react-native-web + esbuild + تعويضات في `shims/` (expo-blur, expo-secure-store, react-native-svg, expo-sqlite, @supabase/supabase-js).
```bash
cd /tmp/webharness
export NODE_PATH=/tmp/webharness/node_modules:/tmp/build/app/node_modules
ALIAS='--alias:react-native=react-native-web --alias:@expo/vector-icons=./shims/vector-icons.tsx --alias:expo-blur=./shims/expo-blur.tsx --alias:expo-secure-store=./shims/expo-secure-store.ts --alias:react-native-svg=./shims/react-native-svg.tsx --alias:expo-sqlite=./shims/expo-sqlite.ts --alias:@supabase/supabase-js=./shims/supabase-js.ts'
./node_modules/.bin/esbuild entry-home2.tsx --bundle --outfile=bundle-home2.js --loader:.png=dataurl --define:process.env.NODE_ENV='"production"' $ALIAS
python3 -m http.server 8765 --bind 127.0.0.1 &
google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --force-device-scale-factor=2 \
  --window-size=412,915 --virtual-time-budget=5000 --screenshot=/downloads/x.png http://127.0.0.1:8765/home2.html
```
ملاحظة: الرندر تقريبي — بيبان فيه الخط والأيقونات والألوان والتخطيط، ومش بديل عن تجربة على تليفون.

## ٦) اللي خلص

- الشكل الجديد بالكامل: توكنز تيل/كريمي/طوبي (غامق + فاتح)، هيدر بأيقونة حساب ومفتاح كسوف، شريط سفلي عائم بـ٥ تابات بيختفي في الشاشات الكاملة.
- الرئيسية (كمّل من مكانك، هدف النهارده، ستريك، الصلاة الجاية، منظر السما، أقسام بتفتح وتقفل)، المكتبة، ذاكر، الدردشة (قايمة + محادثة)، حسابي، ملاحظاتي (بتراجع)، أحاديث وآيات (الآيات بتختفي للمسيحي)، الدخول + استعادة بكود في نفس الصفحة.
- رسايل داخلية بدل alert النظام، منبه المسألة بموديول كوتلن أصلي (شاشة فوق القفل + رنين + ٣ مسائل) — مبني في v1.0.28.
- إصلاحات سابقة شغالة: زرار الرجوع، largeHeap للـPDF، Referer ليوتيوب، expo-sqlite، FCM.

## ٧) اللي فاضل

1. **غرف المواد في الدردشة:** الشاشة والقايمة جاهزين، بس السيرفر لسه مفيهوش قناة/عمود مادة (`chat_messages.subject` مش موجود). لما يتضاف: القايمة هتعرض الغرف من `chat_channels` أو `chat_rooms` تلقائيًا، ومحتاج فلترة المحادثة بالمادة.
2. **الأحاديث:** التاب موجود ومظبوط بس فاضي — ممنوع كتابة حديث من غير مصدرين متطابقين (مجموعة + رقم + نص). الآيات شغالة بنص عثماني من api.alquran.cloud (الكهف ١–١٢).
3. **كود استعادة كلمة السر:** الشاشة جاهزة ومستنية `POST /api/app/password-reset/start` و`/confirm` (العقد في تقرير ٣١/١٢). لحد ما يتعملوا، الاستعادة بترجع رسالة واضحة.
4. **منبه المسألة:** محتاج تأكيد على تليفون حقيقي إنه يفتح فوق شاشة القفل (مفيش جهاز هنا).
5. **محادثة الطلاب:** تصميمها اتظبط؛ لو عايزين فقاعات أدق أو ردود صوتية، دي شغل جاي.

## ٨) حاجات مهمة للوكيل اللي بعدي

- الكود الرسمي في `/workspace/mansitk-app-src` — عدّل هناك وبعدين rsync لنسخة البناء.
- `expo-updates` مقفول عن قصد (`enabled: false`) لحد ما يتربط بـEAS.
- بعد أي `expo prebuild` **لازم** `apply-android-config.sh` و`apply-alarm.sh`، وإلا التوقيع والحزمة والمنبه بيرجعوا للافتراضي.
- المستخدم (عمر) بيحكم من تليفونه بصوت — مفيش تأكيد من غير تجربة على جهاز، ومينفعش نبعت معاينة كإثبات.
- أي توكن GitHub يظهر في أي مخرَج لازم يتغير فورًا (اتعمل مرة).

## google-services.json (إشعارات FCM)

**المكان:** `/workspace/mansitk-app-keys/google-services.json` (صلاحيات ٦٠٠، خارج git — `.gitignore` بيمنعه).
`apply-android-config.sh` بينسخه لجذر المشروع بعدين لـ`android/app/google-services.json` لو مش موجود.

**القيم اللي جواه (من Firebase Console، مشروع `mansitk-app`):**
- project_number: `312533656604` · project_id: `mansitk-app` · storage_bucket: `mansitk-app.appspot.com`
- mobilesdk_app_id: `1:312533656604:android:ba4a59aaf5dea03c9c6bd9` · package: `com.mansitk.app`
- API key: مفتاح «Android key (auto created by Firebase)» من Google Cloud Console.

**لو البيئة اتمسحت ورجع الملف ناقص:**
1. Firebase Console → المشروع `mansitk-app` → ⚙️ Project settings → General → تطبيق أندرويد `com.mansitk.app`.
2. زر **Download google-services.json** (لو التحميل مش واصل للقرص، خد القيم من نفس الصفحة: Project number وApp ID).
3. مفتاح الـAPI: Google Cloud Console → APIs & Services → Credentials → «Android key (auto created by Firebase)» → **Show key**.
4. اكتب الملف بنفس السكيما (project_info / client[0].client_info + api_key[0].current_key / configuration_version "1") في `/workspace/mansitk-app-keys/google-services.json`.
5. تحقق: بعد `expo prebuild` لازم `android/app/build.gradle` يبقى فيه `apply plugin: "com.google.gms.google-services"` و`android/app/src/main/res/values/strings.xml` فيه `google_app_id`.
