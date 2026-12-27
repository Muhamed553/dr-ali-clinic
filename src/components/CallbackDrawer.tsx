import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, PhoneCall, X } from 'lucide-react';
import { createCallbackRequest } from '../lib/api';
import type { Clinic } from '../lib/types';

interface CallbackDrawerProps {
  open: boolean;
  clinics: Clinic[];
  onClose: () => void;
}

export function CallbackDrawer({ open, clinics, onClose }: CallbackDrawerProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [clinicId, setClinicId] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  function resetAndClose() {
    setName('');
    setPhone('');
    setClinicId('');
    setNotes('');
    setError(null);
    setSubmitted(false);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || name.trim().length < 2) {
      setError('يرجى إدخال الاسم.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 9) {
      setError('يرجى إدخال رقم هاتف صحيح.');
      return;
    }

    setSubmitting(true);
    try {
      await createCallbackRequest({
        patient_name: name.trim(),
        patient_phone: phone.trim(),
        clinic_id: clinicId || null,
        notes: notes.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إرسال الطلب.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4">
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="callback-title"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div>
              <h2 id="callback-title" className="text-base font-extrabold text-[#0F2A47]">
                طلب معاودة اتصال
              </h2>
              <p className="text-xs text-slate-500">ستتصل بك السكرتارية لتنسيق موعدك</p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#0F2A47]">تم استلام طلبك بنجاح</h3>
            <p className="font-arabic-body mt-1.5 text-sm text-slate-600">
              شكراً لك، ستقوم سكرتارية عيادة د. علي الشعافي بالاتصال بك في أقرب وقت ممكن.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 w-full rounded-xl bg-[#0F2A47] py-3 text-sm font-bold text-white hover:bg-[#16395F]"
            >
              حسناً
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="cb-name" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                الاسم <span className="text-rose-600">*</span>
              </label>
              <input
                id="cb-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسمك الكامل"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cb-phone" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                رقم الهاتف <span className="text-rose-600">*</span>
              </label>
              <input
                id="cb-phone"
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="091 234 5678"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-left text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cb-clinic" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                العيادة المفضلة (اختياري)
              </label>
              <select
                id="cb-clinic"
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="">أي عيادة مناسبة</option>
                {clinics.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.area})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cb-notes" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                ملاحظة مختصرة (اختياري)
              </label>
              <input
                id="cb-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: يفضل الاتصال صباحاً"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 py-3.5 text-sm font-bold text-white transition hover:bg-teal-800 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>جاري إرسال الطلب...</span>
                </>
              ) : (
                <>
                  <PhoneCall className="h-4 w-4" />
                  <span>إرسال طلب الاتصال</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
