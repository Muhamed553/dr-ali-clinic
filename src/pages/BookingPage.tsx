import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileUp,
  Loader2,
  MapPin,
  Paperclip,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import { createBooking, fetchSlots, uploadAttachment } from '../lib/api';
import {
  VISIT_TYPES,
  formatDateArabic,
  formatTimeArabic,
  getUpcomingDates,
  type Booking,
  type Clinic,
  type SlotsResponse,
} from '../lib/types';

interface BookingPageProps {
  clinics: Clinic[];
  initialClinicId?: string;
  onBackHome: () => void;
}

const STEPS = [
  { num: 1, label: 'العيادة' },
  { num: 2, label: 'نوع الزيارة' },
  { num: 3, label: 'التاريخ والوقت' },
  { num: 4, label: 'بيانات المريض' },
];

export function BookingPage({ clinics, initialClinicId, onBackHome }: BookingPageProps) {
  const [step, setStep] = useState<number>(initialClinicId ? 2 : 1);
  const [clinicId, setClinicId] = useState<string>(initialClinicId || '');
  const [visitType, setVisitType] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  const [slotsData, setSlotsData] = useState<SlotsResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [attachment, setAttachment] = useState<{ key: string; name: string } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedClinic = useMemo(
    () => clinics.find((c) => c.id === clinicId) || null,
    [clinics, clinicId]
  );

  const upcomingDates = useMemo(() => {
    if (!selectedClinic) return [];
    return getUpcomingDates(selectedClinic.working_days, 8);
  }, [selectedClinic]);

  // Auto-select first upcoming working date when entering step 3
  useEffect(() => {
    if (step === 3 && !selectedDate && upcomingDates.length > 0) {
      setSelectedDate(upcomingDates[0]);
    }
  }, [step, selectedDate, upcomingDates]);

  // Fetch available slots whenever clinicId or selectedDate changes
  useEffect(() => {
    if (!clinicId || !selectedDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSlotsError(null);
    setSelectedTime('');

    fetchSlots(clinicId, selectedDate)
      .then((res) => {
        if (!cancelled) setSlotsData(res);
      })
      .catch((err) => {
        if (!cancelled) setSlotsError(err instanceof Error ? err.message : 'تعذر تحميل المواعيد.');
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clinicId, selectedDate]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const res = await uploadAttachment(file);
      setAttachment({ key: res.key, name: res.name });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'تعذر رفع الملف.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (!patientName.trim() || patientName.trim().length < 3) {
      setSubmitError('يرجى إدخال الاسم الكامل للمريض.');
      return;
    }
    const ageNum = Number(patientAge);
    if (!Number.isFinite(ageNum) || ageNum < 1 || ageNum > 120) {
      setSubmitError('يرجى إدخال عمر صحيح.');
      return;
    }
    if (!patientPhone.trim() || patientPhone.replace(/\D/g, '').length < 9) {
      setSubmitError('يرجى إدخال رقم هاتف أو واتساب صحيح.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({
        clinic_id: clinicId,
        visit_type: visitType,
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        patient_name: patientName.trim(),
        patient_age: ageNum,
        patient_phone: patientPhone.trim(),
        notes: notes.trim() || undefined,
        attachment_key: attachment?.key || null,
        attachment_name: attachment?.name || null,
      });
      setConfirmedBooking(booking);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'تعذر إتمام الحجز.');
    } finally {
      setSubmitting(false);
    }
  }

  // Confirmation Screen
  if (confirmedBooking && selectedClinic) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-xl">
          <div className="rounded-3xl border border-teal-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <div className="mt-4 text-center">
              <h1 className="text-2xl font-extrabold text-[#0F2A47]">تم استلام حجزك بنجاح</h1>
              <p className="font-arabic-body mt-1.5 text-sm text-slate-600">
                احتفظ برمز الحجز التالي، وستتواصل معك السكرتارية عبر الواتساب لتأكيد الموعد.
              </p>

              <div className="mt-5 inline-flex flex-col items-center rounded-2xl border border-dashed border-teal-300 bg-teal-50/70 px-8 py-3">
                <span className="text-xs font-semibold text-teal-800">رمز الحجز</span>
                <span className="mt-0.5 text-2xl font-extrabold tracking-wider text-[#0F2A47]" dir="ltr">
                  {confirmedBooking.booking_code}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">المريض:</span>
                <span className="font-bold text-[#0F2A47]">{confirmedBooking.patient_name}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">العيادة:</span>
                <span className="font-bold text-[#0F2A47]">{selectedClinic.name}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">العنوان:</span>
                <span className="font-semibold text-slate-700">{selectedClinic.address}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">نوع الزيارة:</span>
                <span className="font-bold text-[#0F2A47]">{confirmedBooking.visit_type}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">التاريخ:</span>
                <span className="font-bold text-[#0F2A47]">
                  {formatDateArabic(confirmedBooking.appointment_date)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">الوقت:</span>
                <span className="font-bold text-teal-800">
                  {formatTimeArabic(confirmedBooking.appointment_time)}
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
              <p className="font-bold">تعليمات هامة قبل الزيارة:</p>
              <ul className="mt-1.5 list-disc space-y-1 pr-4">
                <li>يرجى الحضور قبل الموعد بـ 15 دقيقة.</li>
                <li>إحضار أي تحاليل بول أو دم أو صور أشعة/سونار سابقة إن وجدت.</li>
                <li>في حال وجود فحص سونار، يُفضل شرب الماء قبل الموعد بساعة.</li>
              </ul>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={selectedClinic.maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-800"
              >
                <MapPin className="h-4 w-4" />
                <span>موقع العيادة على خرائط جوجل</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <span>العودة للرئيسية</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3.5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-bold text-[#0F2A47] hover:bg-slate-100"
          >
            <ArrowRight className="h-4 w-4" />
            <span>الرئيسية</span>
          </button>
          <div className="text-center">
            <p className="text-sm font-extrabold text-[#0F2A47]">حجز موعد جديد</p>
            <p className="text-[11px] text-slate-500">د. علي الشعافي</p>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-6 sm:pt-8">
        {/* Stepper with Progress Bar */}
        <div className="relative mb-7">
          <div className="absolute top-4 right-8 left-8 h-0.5 bg-slate-200" aria-hidden="true">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
          <div className="relative grid grid-cols-4 gap-2">
            {STEPS.map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <div key={s.num} className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition ${
                      active
                        ? 'bg-[#0B2340] text-white shadow-sm ring-4 ring-teal-100'
                        : done
                        ? 'bg-teal-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-400'
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : s.num}
                  </div>
                  <span
                    className={`mt-2 text-[11px] font-bold sm:text-xs ${
                      active ? 'text-[#0B2340]' : done ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 1: Clinic */}
        {step === 1 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-lg font-extrabold text-[#0F2A47]">1. اختر العيادة المناسبة</h2>
            <p className="mt-1 text-sm text-slate-500">
              يتواجد د. علي الشعافي في عيادتين بمدينة طرابلس.
            </p>

            <div className="mt-5 space-y-3">
              {clinics.map((clinic) => {
                const selected = clinicId === clinic.id;
                return (
                  <button
                    key={clinic.id}
                    type="button"
                    onClick={() => {
                      setClinicId(clinic.id);
                      setSelectedDate('');
                      setSelectedTime('');
                    }}
                    className={`w-full rounded-2xl border p-4 text-right transition ${
                      selected
                        ? 'border-teal-600 bg-teal-50/60 ring-2 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2A47] text-teal-300">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-base font-extrabold text-[#0F2A47]">{clinic.name}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{clinic.address}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        {clinic.area}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-teal-800">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{clinic.hours_summary}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={!clinicId}
                onClick={() => setStep(2)}
                className="w-full rounded-xl bg-[#0F2A47] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#16395F] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                التالي: اختيار نوع الزيارة
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Visit Type */}
        {step === 2 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-lg font-extrabold text-[#0F2A47]">2. اختر نوع الزيارة</h2>
            <p className="mt-1 text-sm text-slate-500">
              يساعدنا تحديد نوع الزيارة في تجهيز الوقت المناسب لك.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {VISIT_TYPES.map((vt) => {
                const selected = visitType === vt.id;
                return (
                  <button
                    key={vt.id}
                    type="button"
                    onClick={() => setVisitType(vt.id)}
                    className={`rounded-2xl border p-4 text-right transition ${
                      selected
                        ? 'border-teal-600 bg-teal-50/60 ring-2 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-teal-700" />
                      <span className="text-base font-bold text-[#0F2A47]">{vt.title}</span>
                    </div>
                    <p className="font-arabic-body mt-1.5 text-xs leading-relaxed text-slate-600">
                      {vt.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                السابق
              </button>
              <button
                type="button"
                disabled={!visitType}
                onClick={() => setStep(3)}
                className="flex-1 rounded-xl bg-[#0F2A47] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#16395F] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
              >
                التالي: اختيار اليوم والوقت
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Date & Time */}
        {step === 3 && selectedClinic && (
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-lg font-extrabold text-[#0F2A47]">3. اختر اليوم والوقت المتاح</h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedClinic.name} — {selectedClinic.hours_summary}
            </p>

            {/* Quick upcoming working days */}
            <div className="mt-5">
              <label className="mb-2 block text-xs font-bold text-slate-600">
                أقرب أيام العمل المتاحة:
              </label>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {upcomingDates.map((d) => {
                  const active = selectedDate === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDate(d)}
                      className={`shrink-0 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                        active
                          ? 'border-teal-700 bg-[#0F2A47] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-300'
                      }`}
                    >
                      {formatDateArabic(d).replace(/،?\s*\d{4}/, '')}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3">
                <label htmlFor="custom-date" className="mb-1 block text-xs font-semibold text-slate-500">
                  أو اختر تاريخاً محدداً:
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="custom-date"
                    type="date"
                    value={selectedDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3 text-sm font-semibold text-[#0F2A47] focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Time Slots */}
            <div className="mt-6">
              <label className="mb-2.5 block text-xs font-bold text-slate-600">
                الأوقات المتاحة ليوم {selectedDate ? formatDateArabic(selectedDate) : ''}:
              </label>

              {loadingSlots && (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin text-teal-700" />
                  <span>جاري تحميل الأوقات المتاحة...</span>
                </div>
              )}

              {slotsError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{slotsError}</span>
                </div>
              )}

              {!loadingSlots && slotsData && (
                <>
                  {!slotsData.isWorkingDay ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                      العيادة لا تعمل في هذا اليوم. يرجى اختيار أحد أيام العمل الموضحة أعلاه.
                    </div>
                  ) : slotsData.isDayBlocked ? (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                      عذراً، العيادة مغلقة في هذا التاريخ ({slotsData.blockedReason || 'إجازة طارئة'}).
                      يرجى اختيار يوم آخر.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {slotsData.slots.map((slot) => {
                        const active = selectedTime === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setSelectedTime(slot.time)}
                            className={`rounded-xl border px-3 py-3 text-center text-sm font-bold transition ${
                              !slot.available
                                ? 'cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through'
                                : active
                                ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                                : 'border-slate-200 bg-white text-[#0F2A47] hover:border-teal-400 hover:bg-teal-50/50'
                            }`}
                          >
                            {formatTimeArabic(slot.time)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                السابق
              </button>
              <button
                type="button"
                disabled={!selectedDate || !selectedTime}
                onClick={() => setStep(4)}
                className="flex-1 rounded-xl bg-[#0F2A47] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#16395F] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
              >
                التالي: بيانات المريض
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Patient Details & Optional Upload */}
        {step === 4 && selectedClinic && (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
          >
            <h2 className="text-lg font-extrabold text-[#0F2A47]">4. بيانات المريض وتأكيد الحجز</h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedClinic.name} • {visitType} • {formatDateArabic(selectedDate)} (
              {formatTimeArabic(selectedTime)})
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="patient-name" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                  الاسم الكامل للمريض <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="patient-name"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="مثال: محمد عبد السلام الفيتوري"
                    className="w-full rounded-xl border border-slate-300 py-3 pr-10 pl-3.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="patient-age" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                    العمر (بالسنوات) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="patient-age"
                    type="number"
                    min={1}
                    max={120}
                    required
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="مثال: 45"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="patient-phone" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                    رقم الهاتف / واتساب <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="patient-phone"
                    type="tel"
                    dir="ltr"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="091 234 5678"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-left text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="patient-notes" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                  ملاحظات إضافية أو وصف مختصر للأعراض (اختياري)
                </label>
                <textarea
                  id="patient-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="يمكنك كتابة أي ملاحظات تود إيصالها للطبيب قبل الزيارة..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              {/* Optional Lab/Scan Upload */}
              <div>
                <label className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                  إرفاق تحاليل أو أشعة سابقة (اختياري)
                </label>
                {!attachment ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-teal-400 hover:bg-teal-50/40">
                    {uploading ? (
                      <div className="flex items-center gap-2 text-sm font-semibold text-teal-800">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>جاري رفع الملف...</span>
                      </div>
                    ) : (
                      <>
                        <FileUp className="h-6 w-6 text-teal-700" />
                        <span className="mt-2 text-sm font-bold text-[#0F2A47]">
                          اضغط لاختيار صورة أو ملف PDF
                        </span>
                        <span className="mt-0.5 text-xs text-slate-500">
                          الحد الأقصى 2 ميجابايت (JPG, PNG, PDF)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      disabled={uploading}
                      onChange={handleFileChange}
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm">
                    <div className="flex items-center gap-2 truncate">
                      <Paperclip className="h-4 w-4 shrink-0 text-teal-700" />
                      <span className="truncate font-semibold text-[#0F2A47]">{attachment.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-rose-600"
                      aria-label="إزالة الملف"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {uploadError && <p className="mt-1.5 text-xs font-semibold text-rose-600">{uploadError}</p>}
              </div>
            </div>

            {submitError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                السابق
              </button>
              <button
                type="submit"
                disabled={submitting || uploading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-50 sm:flex-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جاري تأكيد الحجز...</span>
                  </>
                ) : (
                  <>
                    <CalendarCheck className="h-4 w-4" />
                    <span>تأكيد الحجز الآن</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
