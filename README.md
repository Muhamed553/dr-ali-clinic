# عيادة د. علي الشعافي — نظام حجز المواعيد أونلاين

تطبيق ويب عربي بالكامل (`lang="ar" dir="rtl"`) ومصمم أولاً للهواتف لحجز مواعيد **د. علي الشعافي — استشاري أمراض وجراحة المسالك البولية** في طرابلس، ليبيا، مبني للنشر المباشر على **Cloudflare Workers with Static Assets** مع **Cloudflare D1** و **Cloudflare R2**.

## البنية التقنية
- **الواجهة الأمامية**: React + TypeScript + Vite + Tailwind CSS v4 (خط `Cairo` و `IBM Plex Sans Arabic`).
- **الخلفية (API)**: Cloudflare Worker باستخدام `Hono` على المسارات `/api/*`.
- **قاعدة البيانات**: Cloudflare D1 (`schema.sql` و `seed.sql`) مع وضع بديل تلقائي في الذاكرة للتجربة المحلية الفورية.
- **رفع الملفات**: Cloudflare R2 عبر `/api/upload` مع وضع بديل تلقائي إذا لم يكن الـ Bucket مربوطاً محلياً.

## التشغيل المحلي
```bash
npm install
npm run db:init:local
npm run preview
```
> كلمة المرور الافتراضية للتجربة المحلية في `/admin` عند عدم ضبط `ADMIN_PASSWORD` هي `clinic2026`.
> لضبط أسرار محلية، انسخ `.dev.vars.example` إلى `.dev.vars` (مستبعد من Git).

## النشر على Cloudflare Workers عبر GitHub
1. أنشئ قاعدة بيانات D1:
   ```bash
   npx wrangler d1 create dr-ali-clinic-db
   ```
   ثم ضع `database_id` الناتج داخل `wrangler.jsonc`.
2. نفّذ التهجير والبيانات الأولية على D1:
   ```bash
   npx wrangler d1 execute dr-ali-clinic-db --remote --file=./schema.sql
   npx wrangler d1 execute dr-ali-clinic-db --remote --file=./seed.sql
   ```
3. أنشئ R2 Bucket لملفات التحاليل والأشعة:
   ```bash
   npx wrangler r2 bucket create dr-ali-clinic-uploads
   ```
4. أضف أسرار الإدارة (Secrets) من لوحة Cloudflare أو عبر CLI:
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put ADMIN_TOKEN_SECRET
   ```
5. اربط المستودع على Cloudflare Workers (Git Integration) بأمر البناء:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
