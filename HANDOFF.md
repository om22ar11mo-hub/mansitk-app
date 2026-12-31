# تطبيق منصتك — أندرويد (React Native / Expo)

حالة: النسخة الأولى اتبنت واتوقّعت. الأساس شغال (دخول + مكتبة + تنزيل + قارئ).
لسه متجرّبتش على تليفون حقيقي.

## الحقيقة اللي الكود بيعتمد عليها (متحقَّق منها على المنصة الحقيقية)

- الدخول: `s<أرقام الرقم>@ibda2.app` + باسورد، عبر Supabase Auth.
  المشروع: smpgmphafkkaowdjwagn | المفتاح: sb_publishable_… (نفس اللي الموقع بيحمّله).
  الكود بيجرّب الرقم زي ما اتكتب، وبعدين الصيغة المحلية 01… (عشان +20).
- المكتبة: `GET https://www.mansitk.workers.dev/api/books-list` (مفتوح، 630 كتاب وقت الكتابة).
  كل كتاب فيه `file_url` آخره الـslug.
- التنزيل: `POST /api/app/book-file-ticket` بـ`Authorization: Bearer <supabase token>`
  و`{slug}` → `{t, exp}`، وبعدها `GET /api/book-file/<slug>?t=&exp=&dl=1` (بيرجّع 302 على R2، بيدعم Range).
  التذكرة صلاحيتها ١٠ دقايق.
  **مهم:** الـroute ده كان لسه على المعاينة بس. لو رجّع 404 على www، يبقى لسه ما اتنشرش.

## بناء APK من الصفر

```bash
# التولتشين (مش بيتحفظ — /tmp بيتمسح مع rebuild البيئة)
mkdir -p /tmp/build && cd /tmp/build
curl -sSL -o clt.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
curl -sSL -o jdk17.tar.gz "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse?project=jdk"
mkdir -p sdk/cmdline-tools jdk17
(cd sdk/cmdline-tools && unzip -q /tmp/build/clt.zip && mv cmdline-tools latest)
tar xzf jdk17.tar.gz -C jdk17 --strip-components=1
export JAVA_HOME=/tmp/build/jdk17 PATH=/tmp/build/jdk17/bin:$PATH
yes | sdk/cmdline-tools/latest/bin/sdkmanager --sdk_root=/tmp/build/sdk --licenses
sdk/cmdline-tools/latest/bin/sdkmanager --sdk_root=/tmp/build/sdk \
  "platform-tools" "platforms;android-35" "build-tools;34.0.0" "cmake;3.22.1" "ndk;27.1.12297006"

# المشروع
npx create-expo-app@latest app --template blank-typescript --no-install
cd app && npm install
npx expo install expo-secure-store expo-file-system expo-notifications expo-updates \
  @supabase/supabase-js react-native-url-polyfill
npm install react-native-pdf react-native-blob-util
npx expo prebuild --platform android --no-install
bash apply-android-config.sh     # لازم بعد كل prebuild

# البناء
cd android
export ANDROID_HOME=/tmp/build/sdk ANDROID_SDK_ROOT=/tmp/build/sdk CMAKE_BUILD_PARALLEL_LEVEL=1
export MANSITK_KEYSTORE=/workspace/mansitk-app-keys/mansitk-release.jks
export MANSITK_KEYSTORE_PASSWORD=$(cat /workspace/mansitk-app-keys/keystore-password.txt)
./gradlew assembleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a
```

## فخاخ الجهاز (متكررة، متضيّعش وقت فيها)

- الجهاز 1 CPU و2GB رام. Gradle بيموت OOM لو الـheap كبير:
  `org.gradle.jvmargs=-Xmx640m`, `org.gradle.workers.max=1`, `kotlin.compiler.execution.strategy=in-process`,
  و`CMAKE_BUILD_PARALLEL_LEVEL=1`. الكل متطبّق في `apply-android-config.sh`.
- الكوماند الواحد بيتقفل بعد ~120 ثانية، والعمليات اللي في الخلفية بتموت معاه.
  يعني أي خطوة أطول من كده لازم تتقسّم على كذا استدعاء — Gradle بيكمّل من مكانه.
- أول بناء بارد ~15 دقيقة على دفعات. بعدها التعديل في JS بس ~1 دقيقة.
- `/workspace` محدود بـ1GB: التولتشين والبناء في `/tmp`، والمفتاح والكود المصدري في `/workspace`.

## المفتاح

`/workspace/mansitk-app-keys/mansitk-release.jks` + الباسورد جنبه + README بالبصمة.
SHA-256: 0C:BB:22:84:04:6F:58:B5:74:F0:36:85:90:7E:4D:B4:07:12:B1:01:E1:6F:2C:6D:4B:EB:BE:56:A3:0B:0A:99
ضياعه = مفيش تحديث للتطبيق على أجهزة الطلبة تاني. لازم نسخ في مكانين.

## اللي بعده

1. شاشة الافتتاح: الشتلة بتترسم ← فورم الدخول يطلع من تحت ويزقها لفوق ← «منصتك» فوق الفورم.
2. تغيير أيقونة التطبيق من الإعدادات (activity-alias لكل أيقونة).
3. الشات + الإشعارات + OTA (expo-updates).
4. تجربة على تليفون حقيقي.
