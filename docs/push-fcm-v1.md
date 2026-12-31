# إشعارات FCM الحقيقية — اللي لازم يتحط على الـWorker

التطبيق بقى بياخد **توكن FCM** بتاع الجهاز (`getDevicePushTokenAsync`) وبيسجّله على
`POST /api/push/register` زي ما هو. اللي اتغيّر هو **الإرسال**: بدل `exp.host` بقى
FCM HTTP v1 مباشرة.

## ١) السرّ المطلوب على الـWorker

```
wrangler secret put FCM_SERVICE_ACCOUNT
```

ولزّق فيه **محتوى ملف الـservice account كامل** (JSON سطر واحد أو متعدّد الأسطر، زي ما هو).
الملف موجود عندي في `/workspace/mansitk-app-keys/firebase-sa.json` (صلاحيات ٦٠٠، مش في git).
بياناته غير سرية: `mansitk-push@mansitk-app.iam.gserviceaccount.com` — مشروع `mansitk-app`،
والصلاحية `roles/firebasecloudmessaging.admin`.

## ٢) الكود (يستبدل `sendPush` القديمة في الـWorker)

```ts
function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToPkcs8(pem: string): ArrayBuffer {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}

let cachedToken: { value: string; exp: number } | null = null;

/** توكن OAuth من الـservice account (JWT RS256 → token_uri). */
async function fcmAccessToken(env: Env): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.exp - 60 > now) return cachedToken.value;

  const sa = JSON.parse(env.FCM_SERVICE_ACCOUNT) as {
    client_email: string;
    private_key: string;
    private_key_id: string;
    token_uri: string;
  };

  const header = b64url(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT", kid: sa.private_key_id })));
  const claim = b64url(new TextEncoder().encode(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: sa.token_uri,
    iat: now,
    exp: now + 3600,
  })));
  const unsigned = `${header}.${claim}`;

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToPkcs8(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const jwt = `${unsigned}.${b64url(new Uint8Array(sig))}`;

  const res = await fetch(sa.token_uri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const j = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!j.access_token) throw new Error("FCM: مقدرتش آخد توكن");
  cachedToken = { value: j.access_token, exp: now + (j.expires_in ?? 3600) };
  return j.access_token;
}

/** بيبعت لكل الأجهزة المسجّلة، وبيمسح اللي جوجل قالت عليه مش موجود. */
async function sendPush(env: Env, title: string, body: string, data: Record<string, string> = {}) {
  const rows = (await (
    await fetch(`${env.SUPABASE_URL}/rest/v1/push_tokens?select=token`, {
      headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` },
    })
  ).json()) as { token: string }[];
  if (!rows.length) return { sent: 0, dead: 0 };

  const access = await fcmAccessToken(env);
  const projectId = (JSON.parse(env.FCM_SERVICE_ACCOUNT) as { project_id: string }).project_id;
  const dead: string[] = [];
  let sent = 0;

  for (const { token } of rows) {
    const r = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
      method: "POST",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
      body: JSON.stringify({ message: { token, notification: { title, body }, data } }),
    });
    if (r.ok) {
      sent++;
    } else {
      const t = await r.text();
      if (t.includes("UNREGISTERED") || t.includes("INVALID_ARGUMENT") || r.status === 404) dead.push(token);
    }
  }

  if (dead.length) {
    const list = dead.map((d) => `"${d}"`).join(",");
    await fetch(`${env.SUPABASE_URL}/rest/v1/push_tokens?token=in.(${list})`, {
      method: "DELETE",
      headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` },
    });
  }
  return { sent, dead: dead.length };
}
```

## ٣) الـEnv المطلوب

```toml
# في wrangler.toml / [vars] مفيش سرّ هنا — الأسرار على wrangler secret
# FCM_SERVICE_ACCOUNT  ← سرّ (مش في الملف)
```

## ٤) ملاحظات

- `data` في FCM لازم كل قيمها **نصوص** (`Record<string, string>`).
- لازم تكون `firebasecloudmessaging.googleapis.com` مفعّلة على مشروع `mansitk-app`
  (Firebase بيفعّلها تلقائيًا مع أول استخدام للـCloud Messaging).
- أي توكن بيرجع `UNREGISTERED` بيتمسح من الجدول تلقائيًا.
- الحساب اللي بيتحقق منه `/api/push/register` لسه زي ما هو (JWT بتاع Supabase) — مفيش تغيير.
