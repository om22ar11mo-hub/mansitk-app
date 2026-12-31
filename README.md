# منصتك — تطبيق أندرويد

تطبيق React Native (Expo) لمنصة منصتك التعليمية. الواجهة منقولة من المنصة نفسها
(كريمي/تيل/طوبي، Cairo + Lalezar)، ومش ويب-فيو.

## إيه اللي جوه

- `src/` كل الشاشات والمكوّنات: الرئيسية، المكتبة، المراجعات (بمشغّل فيديو داخلي)،
  الدردشة، حسابي، أدواتي (مؤقت تركيز، مواقيت صلاة، إحصائيات، أذكار، خلفيات، منبه).
- `src/glass.tsx` نظام الزجاج: أسطح بـblur حقيقي (`expo-blur`) + حركة spring.
- `src/lib/` الشبكة والتخزين: Supabase + كاش SQLite + طابور كتابات أوفلاين + إشعارات FCM.
- `docs/` توثيق الـendpoints اللي التطبيق بيحتاجها على الـWorker.

## إعادة بناء الـAPK

```bash
npm install
npx expo prebuild --platform android --no-install
bash apply-android-config.sh      # لازم بعد كل prebuild: الاسم، الحزمة، التوقيع، الذاكرة، الصلاحيات
bash build-apk.sh                 # الناتج: android/app/build/outputs/apk/release/app-release.apk
```

`apply-android-config.sh` و`build-apk.sh` فيهم إعدادات الذاكرة اللي البناء محتاجها على
أجهزة صغيرة (512MB heap / 320MB metaspace، بدون daemon، worker واحد).

## حاجات مش في الريبو (بأمان)

- `google-services.json` (إعداد Firebase/FCM) — يتعمل من Firebase Console ويحط في الجذر.
- مفتاح التوقيع `.jks` وباسورده.
- مفتاح خدمة FCM (service account) — بيتحط كـsecret على الـWorker.

## الإصدار

`bump-version.sh` بيزوّد `version` و`versionCode` في `app.json`، والبناء بيتبعت
لـ`https://www.mansitk.workers.dev/app/mansitk.apk`.
# token rotated 2026-12-31T08:49:20Z

