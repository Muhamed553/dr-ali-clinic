import { Hono } from 'hono';
import { cors } from 'hono/cors';

export interface Env {
  DB?: D1Database;
  ASSETS?: Fetcher;
  ADMIN_PASSWORD?: string;
  ADMIN_TOKEN_SECRET?: string;
}

export interface ClinicRecord {
  id: string;
  name: string;
  area: string;
  address: string;
  maps_url: string;
  phone: string;
  hours_summary: string;
  working_days: string; // JSON string of number[]
  slots_json: string;   // JSON string of string[]
}

export interface BookingRecord {
  id: number;
  booking_code: string;
  clinic_id: string;
  visit_type: string;
  appointment_date: string;
  appointment_time: string;
  patient_name: string;
  patient_age: number;
  patient_phone: string;
  notes: string | null;
  attachment_key: string | null;
  attachment_name: string | null;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
}

export interface BlockedDateRecord {
  id: number;
  clinic_id: string;
  blocked_date: string;
  blocked_slot: string | null;
  reason: string | null;
  created_at: string;
}

export interface CallbackRecord {
  id: number;
  patient_name: string;
  patient_phone: string;
  clinic_id: string | null;
  notes: string | null;
  status: 'pending' | 'contacted';
  created_at: string;
}

const DEFAULT_CLINICS: ClinicRecord[] = [
  {
    id: 'alriyada',
    name: 'مركز الريادة التخصصي',
    area: 'تاجوراء',
    address: 'تاجوراء - بئر الأسطى ميلاد، طرابلس',
    maps_url:
      'https://maps.google.com/?q=مركز+الريادة+التخصصي+تاجوراء+بئر+الأسطى+ميلاد+طرابلس',
    phone: '0912345678',
    hours_summary: 'السبت، الإثنين، الأربعاء | 4:00 مساءً - 8:00 مساءً',
    working_days: '[6,1,3]',
    slots_json:
      '["16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30"]',
  },
  {
    id: 'qaddour',
    name: 'مركز قدور الطبي',
    area: 'عين زارة',
    address: 'عين زارة - شارع مصنع النجمة، طرابلس',
    maps_url:
      'https://maps.google.com/?q=مركز+قدور+الطبي+عين+زارة+شارع+مصنع+النجمة+طرابلس',
    phone: '0923456789',
    hours_summary: 'الأحد، الثلاثاء، الخميس | 5:00 مساءً - 9:00 مساءً',
    working_days: '[0,2,4]',
    slots_json:
      '["17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30"]',
  },
];

// Graceful in-memory fallback when D1 is not bound or not yet migrated locally
const memoryStore: {
  bookings: BookingRecord[];
  blockedDates: BlockedDateRecord[];
  callbacks: CallbackRecord[];
  nextBookingId: number;
  nextBlockedId: number;
  nextCallbackId: number;
} = {
  bookings: [
    {
      id: 1,
      booking_code: '#AS-1041',
      clinic_id: 'alriyada',
      visit_type: 'كشف جديد',
      appointment_date: '2026-12-28',
      appointment_time: '16:30',
      patient_name: 'محمد عبد السلام الفيتوري',
      patient_age: 44,
      patient_phone: '0914123456',
      notes: 'ألم في الجانب الأيمن منذ ثلاثة أيام',
      attachment_key: null,
      attachment_name: null,
      status: 'confirmed',
      created_at: '2026-12-27 10:00:00',
    },
    {
      id: 2,
      booking_code: '#AS-1042',
      clinic_id: 'alriyada',
      visit_type: 'عرض تحاليل أو أشعة',
      appointment_date: '2026-12-28',
      appointment_time: '17:30',
      patient_name: 'أحمد الصادق بن علي',
      patient_age: 52,
      patient_phone: '0925987654',
      notes: 'معي صورة مقطعية وتحليل بول حديث',
      attachment_key: null,
      attachment_name: null,
      status: 'pending',
      created_at: '2026-12-27 11:20:00',
    },
    {
      id: 3,
      booking_code: '#AS-1043',
      clinic_id: 'qaddour',
      visit_type: 'متابعة',
      appointment_date: '2026-12-29',
      appointment_time: '18:00',
      patient_name: 'سالم خليفة المصراتي',
      patient_age: 61,
      patient_phone: '0918765432',
      notes: 'متابعة بعد جلسة تفتيت الحصى',
      attachment_key: null,
      attachment_name: null,
      status: 'confirmed',
      created_at: '2026-12-27 12:15:00',
    },
    {
      id: 4,
      booking_code: '#AS-1044',
      clinic_id: 'qaddour',
      visit_type: 'استشارة قبل إجراء',
      appointment_date: '2026-12-29',
      appointment_time: '19:00',
      patient_name: 'طارق مفتاح الزنتاني',
      patient_age: 38,
      patient_phone: '0927112233',
      notes: 'استشارة بخصوص منظار الحالب',
      attachment_key: null,
      attachment_name: null,
      status: 'pending',
      created_at: '2026-12-27 13:05:00',
    },
  ],
  blockedDates: [],
  callbacks: [
    {
      id: 1,
      patient_name: 'الحاج ميلاد عمر القرقني',
      patient_phone: '0912233445',
      clinic_id: 'alriyada',
      notes: 'يفضل الاتصال في الفترة الصباحية لتحديد موعد مناسب',
      status: 'pending',
      created_at: '2026-12-27 09:30:00',
    },
    {
      id: 2,
      patient_name: 'فاطمة المبروك الترهوني',
      patient_phone: '0926677889',
      clinic_id: 'qaddour',
      notes: 'استفسار عن موعد كشف لوالدها',
      status: 'contacted',
      created_at: '2026-12-26 16:40:00',
    },
  ],
  nextBookingId: 5,
  nextBlockedId: 1,
  nextCallbackId: 3,
};

function logEvent(level: 'info' | 'warn' | 'error', event: string, meta?: Record<string, unknown>) {
  console.log(JSON.stringify({ level, event, ts: new Date().toISOString(), ...meta }));
}

async function isD1Ready(db?: D1Database): Promise<boolean> {
  if (!db) return false;
  try {
    await db.prepare('SELECT 1 FROM clinics LIMIT 1').first();
    return true;
  } catch {
    return false;
  }
}

async function signAdminToken(secret: string): Promise<string> {
  const payload = JSON.stringify({ role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 12 });
  const payloadB64 = btoa(payload);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const sigHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${payloadB64}.${sigHex}`;
}

async function verifyAdminToken(token: string, secret: string): Promise<boolean> {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigHex] = parts;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const expectedSig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
    const expectedHex = Array.from(new Uint8Array(expectedSig))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    if (sigHex !== expectedHex) return false;
    const payload = JSON.parse(atob(payloadB64)) as { exp?: number };
    return typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function getTokenSecret(env: Env): string {
  return env.ADMIN_TOKEN_SECRET || env.ADMIN_PASSWORD || 'local-dev-token-secret';
}

function generateBookingCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#AS-${num}`;
}

const app = new Hono<{ Bindings: Env }>();

app.use('/api/*', cors());

// Health check
app.get('/api/health', async (c) => {
  const d1Ready = await isD1Ready(c.env.DB);
  return c.json({
    ok: true,
    storage: {
      d1: d1Ready ? 'connected' : 'memory-fallback',
    },
  });
});

// List clinics
app.get('/api/clinics', async (c) => {
  if (await isD1Ready(c.env.DB)) {
    const { results } = await c.env.DB!.prepare('SELECT * FROM clinics ORDER BY id ASC').all<ClinicRecord>();
    const clinics = results.length > 0 ? results : DEFAULT_CLINICS;
    return c.json({
      clinics: clinics.map((cl) => ({
        ...cl,
        working_days: JSON.parse(cl.working_days) as number[],
        slots: JSON.parse(cl.slots_json) as string[],
      })),
    });
  }
  return c.json({
    clinics: DEFAULT_CLINICS.map((cl) => ({
      ...cl,
      working_days: JSON.parse(cl.working_days) as number[],
      slots: JSON.parse(cl.slots_json) as string[],
    })),
  });
});

// Available slots for a clinic and date
app.get('/api/slots', async (c) => {
  const clinicId = c.req.query('clinicId');
  const date = c.req.query('date');

  if (!clinicId || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return c.json({ error: 'يرجى تحديد العيادة والتاريخ بشكل صحيح.' }, 400);
  }

  let clinic: ClinicRecord | undefined;
  let bookedTimes = new Set<string>();
  let blockedEntries: BlockedDateRecord[] = [];

  if (await isD1Ready(c.env.DB)) {
    const cl = await c.env.DB!.prepare('SELECT * FROM clinics WHERE id = ?').bind(clinicId).first<ClinicRecord>();
    clinic = cl ?? DEFAULT_CLINICS.find((x) => x.id === clinicId);

    const { results: bookings } = await c.env.DB!
      .prepare(
        `SELECT appointment_time FROM bookings
         WHERE clinic_id = ? AND appointment_date = ? AND status != 'cancelled'`
      )
      .bind(clinicId, date)
      .all<{ appointment_time: string }>();
    bookings.forEach((b) => bookedTimes.add(b.appointment_time));

    const { results: blocked } = await c.env.DB!
      .prepare('SELECT * FROM blocked_dates WHERE clinic_id = ? AND blocked_date = ?')
      .bind(clinicId, date)
      .all<BlockedDateRecord>();
    blockedEntries = blocked;
  } else {
    clinic = DEFAULT_CLINICS.find((x) => x.id === clinicId);
    memoryStore.bookings
      .filter((b) => b.clinic_id === clinicId && b.appointment_date === date && b.status !== 'cancelled')
      .forEach((b) => bookedTimes.add(b.appointment_time));
    blockedEntries = memoryStore.blockedDates.filter(
      (b) => b.clinic_id === clinicId && b.blocked_date === date
    );
  }

  if (!clinic) {
    return c.json({ error: 'العيادة المختارة غير موجودة.' }, 404);
  }

  const workingDays = JSON.parse(clinic.working_days) as number[];
  const allSlots = JSON.parse(clinic.slots_json) as string[];
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const isWorkingDay = workingDays.includes(weekday);

  const fullDayBlock = blockedEntries.find((b) => !b.blocked_slot);
  const blockedSlotSet = new Set(blockedEntries.filter((b) => b.blocked_slot).map((b) => b.blocked_slot!));

  const slots = allSlots.map((time) => {
    if (!isWorkingDay) {
      return { time, available: false, reason: 'خارج أيام العمل' };
    }
    if (fullDayBlock) {
      return { time, available: false, reason: fullDayBlock.reason || 'العيادة مغلقة في هذا اليوم' };
    }
    if (blockedSlotSet.has(time)) {
      return { time, available: false, reason: 'غير متاح' };
    }
    if (bookedTimes.has(time)) {
      return { time, available: false, reason: 'محجوز' };
    }
    return { time, available: true, reason: null };
  });

  return c.json({
    clinicId,
    date,
    isWorkingDay,
    isDayBlocked: Boolean(fullDayBlock),
    blockedReason: fullDayBlock?.reason || null,
    slots,
  });
});

// Optional patient lab/scan file upload stored in D1 (no R2 required)
app.post('/api/upload', async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return c.json({ error: 'يرجى اختيار ملف للرفع.' }, 400);
    }

    const maxBytes = 2 * 1024 * 1024; // 2 MB
    if (file.size > maxBytes) {
      return c.json({ error: 'حجم الملف يتجاوز الحد المسموح به (2 ميجابايت).' }, 400);
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
    ];
    if (file.type && !allowedTypes.includes(file.type)) {
      return c.json({ error: 'صيغة الملف غير مدعومة. يرجى رفع صورة (JPG/PNG) أو ملف PDF.' }, 400);
    }

    const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : 'bin';
    const key = `att-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    if (await isD1Ready(c.env.DB)) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      const dataBase64 = btoa(binary);

      await c.env.DB!
        .prepare(
          `INSERT INTO attachments (key, file_name, content_type, size_bytes, data_base64)
           VALUES (?, ?, ?, ?, ?)`
        )
        .bind(key, file.name, file.type || 'application/octet-stream', file.size, dataBase64)
        .run();

      logEvent('info', 'd1_upload_success', { key, size: file.size });
      return c.json({
        key,
        name: file.name,
        size: file.size,
        storage: 'd1',
      });
    }

    // Graceful fallback when D1 is not bound locally
    logEvent('warn', 'd1_not_bound_upload_fallback', { name: file.name, size: file.size });
    return c.json({
      key: `local-mock/${key}`,
      name: file.name,
      size: file.size,
      storage: 'local-fallback',
      message: 'تم إرفاق الملف بنجاح (وضع التجربة المحلي).',
    });
  } catch (err) {
    logEvent('error', 'upload_failed', { error: String(err) });
    return c.json({ error: 'تعذر رفع الملف حالياً. يمكنك إكمال الحجز وإحضار التحاليل معك للعيادة.' }, 500);
  }
});

// Create a new booking
app.post('/api/bookings', async (c) => {
  try {
    const body = (await c.req.json()) as {
      clinic_id?: string;
      visit_type?: string;
      appointment_date?: string;
      appointment_time?: string;
      patient_name?: string;
      patient_age?: number | string;
      patient_phone?: string;
      notes?: string;
      attachment_key?: string | null;
      attachment_name?: string | null;
    };

    const clinicId = body.clinic_id?.trim();
    const visitType = body.visit_type?.trim();
    const date = body.appointment_date?.trim();
    const time = body.appointment_time?.trim();
    const patientName = body.patient_name?.trim();
    const patientAge = Number(body.patient_age);
    const patientPhone = body.patient_phone?.trim();

    if (!clinicId || !visitType || !date || !time) {
      return c.json({ error: 'يرجى استكمال بيانات العيادة ونوع الزيارة والتاريخ والوقت.' }, 400);
    }
    if (!patientName || patientName.length < 3) {
      return c.json({ error: 'يرجى إدخال الاسم الكامل للمريض.' }, 400);
    }
    if (!Number.isFinite(patientAge) || patientAge < 1 || patientAge > 120) {
      return c.json({ error: 'يرجى إدخال عمر صحيح.' }, 400);
    }
    if (!patientPhone || patientPhone.replace(/\D/g, '').length < 9) {
      return c.json({ error: 'يرجى إدخال رقم هاتف أو واتساب صحيح.' }, 400);
    }

    const bookingCode = generateBookingCode();
    const notes = body.notes?.trim() || null;
    const attachmentKey = body.attachment_key || null;
    const attachmentName = body.attachment_name || null;

    if (await isD1Ready(c.env.DB)) {
      const existing = await c.env.DB!
        .prepare(
          `SELECT id FROM bookings
           WHERE clinic_id = ? AND appointment_date = ? AND appointment_time = ? AND status != 'cancelled'
           LIMIT 1`
        )
        .bind(clinicId, date, time)
        .first();

      if (existing) {
        return c.json({ error: 'عذراً، هذا الموعد تم حجزه للتو. يرجى اختيار وقت آخر.' }, 409);
      }

      const result = await c.env.DB!
        .prepare(
          `INSERT INTO bookings (
            booking_code, clinic_id, visit_type, appointment_date, appointment_time,
            patient_name, patient_age, patient_phone, notes, attachment_key, attachment_name, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
        )
        .bind(
          bookingCode,
          clinicId,
          visitType,
          date,
          time,
          patientName,
          patientAge,
          patientPhone,
          notes,
          attachmentKey,
          attachmentName
        )
        .run();

      const created = await c.env.DB!
        .prepare('SELECT * FROM bookings WHERE id = ?')
        .bind(result.meta.last_row_id)
        .first<BookingRecord>();

      logEvent('info', 'booking_created', { bookingCode, clinicId, date, time });
      return c.json({ booking: created }, 201);
    }

    // Memory fallback
    const conflict = memoryStore.bookings.find(
      (b) =>
        b.clinic_id === clinicId &&
        b.appointment_date === date &&
        b.appointment_time === time &&
        b.status !== 'cancelled'
    );
    if (conflict) {
      return c.json({ error: 'عذراً، هذا الموعد تم حجزه للتو. يرجى اختيار وقت آخر.' }, 409);
    }

    const newBooking: BookingRecord = {
      id: memoryStore.nextBookingId++,
      booking_code: bookingCode,
      clinic_id: clinicId,
      visit_type: visitType,
      appointment_date: date,
      appointment_time: time,
      patient_name: patientName,
      patient_age: patientAge,
      patient_phone: patientPhone,
      notes,
      attachment_key: attachmentKey,
      attachment_name: attachmentName,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    memoryStore.bookings.unshift(newBooking);
    return c.json({ booking: newBooking }, 201);
  } catch (err) {
    logEvent('error', 'booking_create_error', { error: String(err) });
    return c.json({ error: 'حدث خطأ أثناء تأكيد الحجز. يرجى المحاولة مرة أخرى.' }, 500);
  }
});

// Submit a callback request
app.post('/api/callbacks', async (c) => {
  try {
    const body = (await c.req.json()) as {
      patient_name?: string;
      patient_phone?: string;
      clinic_id?: string | null;
      notes?: string;
    };

    const patientName = body.patient_name?.trim();
    const patientPhone = body.patient_phone?.trim();
    const clinicId = body.clinic_id?.trim() || null;
    const notes = body.notes?.trim() || null;

    if (!patientName || patientName.length < 2) {
      return c.json({ error: 'يرجى إدخال الاسم.' }, 400);
    }
    if (!patientPhone || patientPhone.replace(/\D/g, '').length < 9) {
      return c.json({ error: 'يرجى إدخال رقم هاتف صحيح.' }, 400);
    }

    if (await isD1Ready(c.env.DB)) {
      const result = await c.env.DB!
        .prepare(
          `INSERT INTO callback_requests (patient_name, patient_phone, clinic_id, notes, status)
           VALUES (?, ?, ?, ?, 'pending')`
        )
        .bind(patientName, patientPhone, clinicId, notes)
        .run();

      const created = await c.env.DB!
        .prepare('SELECT * FROM callback_requests WHERE id = ?')
        .bind(result.meta.last_row_id)
        .first<CallbackRecord>();
      return c.json({ callback: created }, 201);
    }

    const created: CallbackRecord = {
      id: memoryStore.nextCallbackId++,
      patient_name: patientName,
      patient_phone: patientPhone,
      clinic_id: clinicId,
      notes,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    memoryStore.callbacks.unshift(created);
    return c.json({ callback: created }, 201);
  } catch (err) {
    logEvent('error', 'callback_create_error', { error: String(err) });
    return c.json({ error: 'تعذر إرسال طلب الاتصال. يرجى المحاولة مرة أخرى.' }, 500);
  }
});

// Admin login
app.post('/api/admin/login', async (c) => {
  try {
    const body = (await c.req.json()) as { password?: string };
    const expectedPassword = c.env.ADMIN_PASSWORD || 'clinic2026';

    if (!body.password || body.password !== expectedPassword) {
      return c.json({ error: 'كلمة المرور غير صحيحة.' }, 401);
    }

    const token = await signAdminToken(getTokenSecret(c.env));
    return c.json({ token });
  } catch {
    return c.json({ error: 'تعذر تسجيل الدخول.' }, 400);
  }
});

// Admin auth middleware
app.use('/api/admin/*', async (c, next) => {
  if (c.req.path === '/api/admin/login') {
    return next();
  }
  const auth = c.req.header('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const valid = token ? await verifyAdminToken(token, getTokenSecret(c.env)) : false;
  if (!valid) {
    return c.json({ error: 'انتهت الجلسة أو غير مصرح بالدخول. يرجى تسجيل الدخول مجدداً.' }, 401);
  }
  return next();
});

// Admin: list bookings
app.get('/api/admin/bookings', async (c) => {
  const clinicId = c.req.query('clinicId');
  const status = c.req.query('status');

  if (await isD1Ready(c.env.DB)) {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (clinicId && clinicId !== 'all') {
      clauses.push('clinic_id = ?');
      params.push(clinicId);
    }
    if (status && status !== 'all') {
      clauses.push('status = ?');
      params.push(status);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const sql = `SELECT * FROM bookings ${where} ORDER BY appointment_date DESC, appointment_time ASC`;
    const { results } = await c.env.DB!.prepare(sql).bind(...params).all<BookingRecord>();
    return c.json({ bookings: results });
  }

  let list = [...memoryStore.bookings];
  if (clinicId && clinicId !== 'all') list = list.filter((b) => b.clinic_id === clinicId);
  if (status && status !== 'all') list = list.filter((b) => b.status === status);
  return c.json({ bookings: list });
});

// Admin: update booking status
app.patch('/api/admin/bookings/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = (await c.req.json()) as { status?: BookingRecord['status'] };
  const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

  if (!body.status || !validStatuses.includes(body.status)) {
    return c.json({ error: 'حالة الحجز غير صالحة.' }, 400);
  }

  if (await isD1Ready(c.env.DB)) {
    await c.env.DB!.prepare('UPDATE bookings SET status = ? WHERE id = ?').bind(body.status, id).run();
    const updated = await c.env.DB!.prepare('SELECT * FROM bookings WHERE id = ?').bind(id).first<BookingRecord>();
    if (!updated) return c.json({ error: 'الحجز غير موجود.' }, 404);
    return c.json({ booking: updated });
  }

  const found = memoryStore.bookings.find((b) => b.id === id);
  if (!found) return c.json({ error: 'الحجز غير موجود.' }, 404);
  found.status = body.status;
  return c.json({ booking: found });
});

// Admin: list callbacks
app.get('/api/admin/callbacks', async (c) => {
  if (await isD1Ready(c.env.DB)) {
    const { results } = await c.env.DB!
      .prepare('SELECT * FROM callback_requests ORDER BY created_at DESC')
      .all<CallbackRecord>();
    return c.json({ callbacks: results });
  }
  return c.json({ callbacks: memoryStore.callbacks });
});

// Admin: update callback status
app.patch('/api/admin/callbacks/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = (await c.req.json()) as { status?: CallbackRecord['status'] };
  if (!body.status || !['pending', 'contacted'].includes(body.status)) {
    return c.json({ error: 'حالة الطلب غير صالحة.' }, 400);
  }

  if (await isD1Ready(c.env.DB)) {
    await c.env.DB!.prepare('UPDATE callback_requests SET status = ? WHERE id = ?').bind(body.status, id).run();
    const updated = await c.env.DB!
      .prepare('SELECT * FROM callback_requests WHERE id = ?')
      .bind(id)
      .first<CallbackRecord>();
    if (!updated) return c.json({ error: 'الطلب غير موجود.' }, 404);
    return c.json({ callback: updated });
  }

  const found = memoryStore.callbacks.find((cb) => cb.id === id);
  if (!found) return c.json({ error: 'الطلب غير موجود.' }, 404);
  found.status = body.status;
  return c.json({ callback: found });
});

// Admin: list blocked dates/slots
app.get('/api/admin/blocked-dates', async (c) => {
  if (await isD1Ready(c.env.DB)) {
    const { results } = await c.env.DB!
      .prepare('SELECT * FROM blocked_dates ORDER BY blocked_date ASC')
      .all<BlockedDateRecord>();
    return c.json({ blockedDates: results });
  }
  return c.json({ blockedDates: memoryStore.blockedDates });
});

// Admin: add blocked date or slot
app.post('/api/admin/blocked-dates', async (c) => {
  const body = (await c.req.json()) as {
    clinic_id?: string;
    blocked_date?: string;
    blocked_slot?: string | null;
    reason?: string;
  };

  if (!body.clinic_id || !body.blocked_date || !/^\d{4}-\d{2}-\d{2}$/.test(body.blocked_date)) {
    return c.json({ error: 'يرجى تحديد العيادة والتاريخ بشكل صحيح.' }, 400);
  }

  const blockedSlot = body.blocked_slot?.trim() || null;
  const reason = body.reason?.trim() || 'إجازة طارئة / إغلاق مؤقت';

  if (await isD1Ready(c.env.DB)) {
    const result = await c.env.DB!
      .prepare(
        `INSERT INTO blocked_dates (clinic_id, blocked_date, blocked_slot, reason)
         VALUES (?, ?, ?, ?)`
      )
      .bind(body.clinic_id, body.blocked_date, blockedSlot, reason)
      .run();

    const created = await c.env.DB!
      .prepare('SELECT * FROM blocked_dates WHERE id = ?')
      .bind(result.meta.last_row_id)
      .first<BlockedDateRecord>();
    return c.json({ blockedDate: created }, 201);
  }

  const created: BlockedDateRecord = {
    id: memoryStore.nextBlockedId++,
    clinic_id: body.clinic_id,
    blocked_date: body.blocked_date,
    blocked_slot: blockedSlot,
    reason,
    created_at: new Date().toISOString(),
  };
  memoryStore.blockedDates.push(created);
  return c.json({ blockedDate: created }, 201);
});

// Admin: delete blocked date/slot
app.delete('/api/admin/blocked-dates/:id', async (c) => {
  const id = Number(c.req.param('id'));
  if (await isD1Ready(c.env.DB)) {
    await c.env.DB!.prepare('DELETE FROM blocked_dates WHERE id = ?').bind(id).run();
    return c.json({ ok: true });
  }
  memoryStore.blockedDates = memoryStore.blockedDates.filter((b) => b.id !== id);
  return c.json({ ok: true });
});

// Fallback to Static Assets for SPA routes
app.all('*', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.text('Not Found', 404);
});

export default app;
