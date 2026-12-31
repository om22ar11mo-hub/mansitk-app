# Push notifications — migration + Worker endpoint

## 1) Migration (إضافة فقط — مفيش أي تعديل على جداول موجودة)

```sql
-- backup أولاً (شغّلها قبل أي حاجة):
-- pg_dump "$DATABASE_URL" --schema=public --no-owner > backup-$(date +%F-%H%M).sql

create table if not exists public.push_tokens (
  token       text primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  platform    text not null default 'android',
  updated_at  timestamptz not null default now()
);

create index if not exists push_tokens_user_idx on public.push_tokens(user_id);

alter table public.push_tokens enable row level security;

-- كل طالب يشوف/يعدّل صفوفه بس
create policy "push_tokens select own" on public.push_tokens
  for select using (auth.uid() = user_id);
create policy "push_tokens insert own" on public.push_tokens
  for insert with check (auth.uid() = user_id);
create policy "push_tokens update own" on public.push_tokens
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "push_tokens delete own" on public.push_tokens
  for delete using (auth.uid() = user_id);
```

## 2) Worker: `/api/push/register`

```ts
// POST /api/push/register  (Authorization: Bearer <supabase access token>)
// body: { token: string, platform?: "android" | "ios" }
async function registerPush(req: Request, env: Env) {
  const auth = req.headers.get("Authorization") ?? "";
  const jwt = auth.replace(/^Bearer\s+/i, "");
  if (!jwt) return json({ error: "مش مسجّل دخول" }, 401);

  const who = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${jwt}` },
  });
  if (!who.ok) return json({ error: "الجلسة منتهية" }, 401);
  const user = await who.json();

  const body = await req.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  if (!token) return json({ error: "التوكن مطلوب" }, 400);

  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/push_tokens?on_conflict=token`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify([{ token, user_id: user.id, platform: body?.platform ?? "android" }]),
  });
  if (!res.ok) return json({ error: "مش قادر أحفظ التوكن" }, 500);
  return json({ ok: true });
}
```

## 3) Worker: إرسال الإشعار عند نزول إعلان أو ملف

```ts
// بيتنادى بعد حفظ الإعلان/الملف من كود الأدمن
async function sendPush(env: Env, title: string, body: string, data: Record<string, unknown> = {}) {
  const rows = await (await fetch(`${env.SUPABASE_URL}/rest/v1/push_tokens?select=token`, {
    headers: { apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` },
  })).json() as { token: string }[];

  const tokens = rows.map((r) => r.token);
  for (let i = 0; i < tokens.length; i += 100) {
    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(tokens.slice(i, i + 100).map((to) => ({ to, title, body, data, sound: "default" }))),
    });
  }
}
```

- أندرويد محتاج FCM V1 في EAS (`eas credentials`).
- أي token بيرجع `DeviceNotRegistered` يتمسح من الجدول.
- الـreceipts بتتراجع من Cron Trigger بعد ~١٥ دقيقة.
