-- Realistic Arabic seed data for Tripoli, Libya clinics & initial bookings
-- Apply locally: npx wrangler d1 execute dr-ali-clinic-db --local --file=./seed.sql

INSERT OR REPLACE INTO clinics (id, name, area, address, maps_url, phone, hours_summary, working_days, slots_json)
VALUES
  (
    'alriyada',
    'مركز الريادة التخصصي',
    'تاجوراء',
    'تاجوراء - بئر الأسطى ميلاد، طرابلس',
    'https://maps.google.com/?q=مركز+الريادة+التخصصي+تاجوراء+بئر+الأسطى+ميلاد+طرابلس',
    '0912345678',
    'السبت، الإثنين، الأربعاء | 4:00 مساءً - 8:00 مساءً',
    '[6,1,3]',
    '["16:00","16:30","17:00","17:30","18:00","18:30","19:00","19:30"]'
  ),
  (
    'qaddour',
    'مركز قدور الطبي',
    'عين زارة',
    'عين زارة - شارع مصنع النجمة، طرابلس',
    'https://maps.google.com/?q=مركز+قدور+الطبي+عين+زارة+شارع+مصنع+النجمة+طرابلس',
    '0923456789',
    'الأحد، الثلاثاء، الخميس | 5:00 مساءً - 9:00 مساءً',
    '[0,2,4]',
    '["17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30"]'
  );

INSERT OR IGNORE INTO bookings (
  booking_code, clinic_id, visit_type, appointment_date, appointment_time,
  patient_name, patient_age, patient_phone, notes, status
) VALUES
  ('#AS-1041', 'alriyada', 'كشف جديد', '2026-12-28', '16:30', 'محمد عبد السلام الفيتوري', 44, '0914123456', 'ألم في الجانب الأيمن منذ ثلاثة أيام', 'confirmed'),
  ('#AS-1042', 'alriyada', 'عرض تحاليل أو أشعة', '2026-12-28', '17:30', 'أحمد الصادق بن علي', 52, '0925987654', 'معي صورة مقطعية وتحليل بول حديث', 'pending'),
  ('#AS-1043', 'qaddour', 'متابعة', '2026-12-29', '18:00', 'سالم خليفة المصراتي', 61, '0918765432', 'متابعة بعد جلسة تفتيت الحصى', 'confirmed'),
  ('#AS-1044', 'qaddour', 'استشارة قبل إجراء', '2026-12-29', '19:00', 'طارق مفتاح الزنتاني', 38, '0927112233', 'استشارة بخصوص منظار الحالب', 'pending'),
  ('#AS-1045', 'alriyada', 'كشف جديد', '2026-12-26', '18:00', 'عبد الرحمن الهادي الشريف', 49, '0913344556', '', 'completed');

INSERT OR IGNORE INTO callback_requests (patient_name, patient_phone, clinic_id, notes, status)
VALUES
  ('الحاج ميلاد عمر القرقني', '0912233445', 'alriyada', 'يفضل الاتصال في الفترة الصباحية لتحديد موعد مناسب', 'pending'),
  ('فاطمة المبروك الترهوني', '0926677889', 'qaddour', 'استفسار عن موعد كشف لوالدها', 'contacted');
