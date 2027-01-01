# دليل نشر تطبيق «مِشْكَاة | MISHKAT» على `www.mishkat.ma`

المستودع: `https://github.com/rachidagha2011-sudo/-MISHKAT`  
المالك: `EL BALGHITI EPS` (`© 2026 EL BALGHITI EPS`)

> **مهم:** قبل النشر، صدّر/ارفع آخر تحديثات المشروع من بيئة العمل إلى GitHub، ولا ترفع أي ملف `.env` أو مفتاح API سري إلى المستودع.

---

## 1. النشر على Render (الأسهل)
1. افتح `https://render.com` وسجّل الدخول بحساب GitHub.
2. اضغط **New → Blueprint** واختر مستودع `rachidagha2011-sudo/-MISHKAT` (سيقرأ ملف `render.yaml` تلقائياً).
3. أضف المتغيّر السري **`GEMINI_API_KEY`** داخل لوحة **Environment**.
4. بعد نجاح النشر، افتح **Settings → Custom Domains** وأضف:
   - `www.mishkat.ma`
   - `mishkat.ma` (تحويل إلى `https://www.mishkat.ma`)
5. انسخ سجل DNS الذي تعرضه لك Render وأضفه عند مسجّل نطاق `.ma`.

---

## 2. النشر على Railway
1. افتح `https://railway.app` واختر **New Project → Deploy from GitHub repo**.
2. اختر مستودع `-MISHKAT` (سيستخدم ملف `Dockerfile` تلقائياً).
3. في تبويب **Variables** أضف:
   - `NODE_ENV=production`
   - `GEMINI_API_KEY=<مفتاحك السري>`
   - `APP_URL=https://www.mishkat.ma`
4. من **Settings → Networking → Custom Domain** أضف `www.mishkat.ma` وطبّق سجل `CNAME` في DNS.

---

## 3. النشر على Google Cloud Run
1. من Google Cloud Console افتح **Cloud Run → Create Service**.
2. اختر **Continuously deploy from a repository** واربط `rachidagha2011-sudo/-MISHKAT` باستخدام `Dockerfile`.
3. اضبط متغيّرات البيئة: `NODE_ENV=production` و`GEMINI_API_KEY` و`APP_URL=https://www.mishkat.ma`.
4. من **Manage Custom Domains** أضف `www.mishkat.ma` واتبع سجلات DNS المعروضة (شهادة SSL تُفعّل تلقائياً).

---

## 4. إعداد DNS عند مسجّل نطاق `.ma`
| النوع | الاسم / Host | القيمة / Value |
| --- | --- | --- |
| `CNAME` | `www` | القيمة التي تمنحك إياها الاستضافة (Render / Railway / Cloud Run) |
| `A` أو `Redirect` | `@` (`mishkat.ma`) | توجيه إلى `https://www.mishkat.ma` أو IP الاستضافة |

---

## 5. تفعيل تسجيل الدخول Google على النطاق الجديد
بعد أن يعمل الرابط `https://www.mishkat.ma`:
1. افتح **Firebase Console ← Authentication ← Settings ← Authorized domains**.
2. أضف النطاقين:
   - `www.mishkat.ma`
   - `mishkat.ma`
