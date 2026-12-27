export interface Clinic {
  id: string;
  name: string;
  area: string;
  address: string;
  maps_url: string;
  phone: string;
  hours_summary: string;
  working_days: number[];
  slots: string[];
}

export interface SlotItem {
  time: string;
  available: boolean;
  reason: string | null;
}

export interface SlotsResponse {
  clinicId: string;
  date: string;
  isWorkingDay: boolean;
  isDayBlocked: boolean;
  blockedReason: string | null;
  slots: SlotItem[];
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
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
  status: BookingStatus;
  created_at: string;
}

export interface CallbackRequest {
  id: number;
  patient_name: string;
  patient_phone: string;
  clinic_id: string | null;
  notes: string | null;
  status: 'pending' | 'contacted';
  created_at: string;
}

export interface BlockedDate {
  id: number;
  clinic_id: string;
  blocked_date: string;
  blocked_slot: string | null;
  reason: string | null;
  created_at: string;
}

export const VISIT_TYPES = [
  {
    id: 'كشف جديد',
    title: 'كشف جديد',
    description: 'فحص وتشخيص شامل لحالة جديدة أو أعراض حالية',
  },
  {
    id: 'متابعة',
    title: 'متابعة',
    description: 'متابعة خطة علاجية سابقة أو ما بعد إجراء طبي',
  },
  {
    id: 'عرض تحاليل أو أشعة',
    title: 'عرض تحاليل أو أشعة',
    description: 'مراجعة نتائج التحاليل المخبرية أو صور الأشعة والموجات',
  },
  {
    id: 'استشارة قبل إجراء',
    title: 'استشارة قبل إجراء',
    description: 'تقييم ومناقشة خطة المنظار أو التدخل الجراحي المحدود',
  },
] as const;

export const STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'قيد الانتظار',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  confirmed: {
    label: 'مؤكد',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  completed: {
    label: 'مكتمل',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  cancelled: {
    label: 'ملغي',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const SERVICES = [
  {
    title: 'حصوات الكلى وتفتيت الحصى',
    description:
      'تشخيص دقيق لحصوات الكلى والحالب والمثانة، وتحديد أنسب خطة علاجية دوائية أو بالتفتيت والمنظار.',
    icon: 'kidney',
  },
  {
    title: 'أمراض والتهابات المسالك البولية',
    description:
      'علاج التهابات المسالك البولية المتكررة، تضخم البروستاتا، واضطرابات التبول بأحدث البروتوكولات الطبية.',
    icon: 'shield',
  },
  {
    title: 'صحة الرجل',
    description:
      'رعاية متخصصة وسرية تامة لمشكلات الخصوبة، دوالي الخصية، والاضطرابات الهرمونية والوظيفية.',
    icon: 'heart',
  },
  {
    title: 'مناظير المسالك البولية',
    description:
      'مناظير تشخيصية وعلاجية دقيقة للمثانة والحالب والكلى بأعلى معايير الأمان والتعقيم.',
    icon: 'microscope',
  },
  {
    title: 'الجراحة بالمنظار والتدخل المحدود',
    description:
      'إجراءات جراحية حديثة بتدخل محدود لتقليل الألم وتسريع فترة التعافي والعودة للحياة الطبيعية.',
    icon: 'activity',
  },
] as const;

export const PREP_FAQS = [
  {
    q: 'ما الذي يجب إحضاره معي في يوم الزيارة؟',
    a: 'يرجى إحضار أي تحاليل بول أو دم سابقة، صور الأشعة أو السونار (الألتراساوند) أو الأشعة المقطعية إن وجدت، وقائمة بالأدوية التي تتناولها حالياً.',
  },
  {
    q: 'هل يجب الحضور والمثانة ممتلئة قبل الفحص؟',
    a: 'في حال كان لديك فحص بالموجات فوق الصوتية (السونار) للمسالك البولية أو البروستاتا، يُفضل شرب كوبين إلى ثلاثة أكواب من الماء قبل الموعد بساعة تقريباً.',
  },
  {
    q: 'هل يحتاج الحجز إلى إنشاء حساب أو دفع مسبق؟',
    a: 'لا، يمكنك حجز موعدك مباشرة خلال دقيقة واحدة بدون إنشاء حساب. يتم دفع رسوم الكشف في العيادة عند الحضور.',
  },
  {
    q: 'كيف يتم تأكيد موعدي بعد إرسال الحجز؟',
    a: 'بعد إتمام الحجز سيظهر لك رمز الحجز مباشرة، كما ستتواصل معك سكرتارية العيادة عبر الواتساب أو الهاتف لتأكيد الموعد وتذكيرك به.',
  },
  {
    q: 'هل يمكنني تعديل أو إلغاء الموعد إذا طرأ ظرف؟',
    a: 'نعم بكل سهولة، يرجى التواصل مع سكرتارية العيادة قبل الموعد بوقت كافٍ عبر الواتساب أو طلب معاودة اتصال لنتمكن من إعادة جدولة الموعد.',
  },
] as const;

export function formatTimeArabic(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'مساءً' : 'صباحاً';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

export function formatDateArabic(dateStr: string): string {
  try {
    const date = new Date(`${dateStr}T12:00:00Z`);
    return new Intl.DateTimeFormat('ar-LY', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function normalizeLibyanPhoneForWa(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('218')) return digits;
  if (digits.startsWith('00218')) return digits.slice(2);
  if (digits.startsWith('0')) return `218${digits.slice(1)}`;
  return `218${digits}`;
}

export function buildWhatsAppConfirmUrl(booking: Booking, clinicName: string): string {
  const phone = normalizeLibyanPhoneForWa(booking.patient_phone);
  const dateLabel = formatDateArabic(booking.appointment_date);
  const timeLabel = formatTimeArabic(booking.appointment_time);
  const text = `السلام عليكم أستاذ ${booking.patient_name}،
نؤكد لكم حجز موعدكم لدى د. علي الشعافي (استشاري أمراض وجراحة المسالك البولية).

• رمز الحجز: ${booking.booking_code}
• العيادة: ${clinicName}
• التاريخ: ${dateLabel}
• الوقت: ${timeLabel}
• نوع الزيارة: ${booking.visit_type}

نتمنى لكم دوام الصحة والعافية، ونرجو الحضور قبل الموعد بـ 15 دقيقة مع إحضار أي تحاليل أو أشعة سابقة.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function getUpcomingDates(workingDays: number[], count = 8): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < 35 && dates.length < count; i++) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i));
    if (workingDays.includes(d.getUTCDay())) {
      dates.push(d.toISOString().slice(0, 10));
    }
  }
  return dates;
}
