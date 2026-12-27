import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarOff,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Paperclip,
  Phone,
  PhoneCall,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  addBlockedDate,
  adminLogin,
  fetchAdminBookings,
  fetchAdminCallbacks,
  fetchBlockedDates,
  removeBlockedDate,
  updateBookingStatus,
  updateCallbackStatus,
} from '../lib/api';
import {
  STATUS_META,
  buildWhatsAppConfirmUrl,
  formatDateArabic,
  formatTimeArabic,
  type BlockedDate,
  type Booking,
  type BookingStatus,
  type CallbackRequest,
  type Clinic,
} from '../lib/types';

interface AdminPageProps {
  clinics: Clinic[];
  onBackHome: () => void;
}

type AdminTab = 'bookings' | 'callbacks' | 'schedule';

export function AdminPage({ clinics, onBackHome }: AdminPageProps) {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem('clinic_admin_token') || '');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('bookings');
  const [clinicFilter, setClinicFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [callbacks, setCallbacks] = useState<CallbackRequest[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Schedule block form state
  const [blockClinicId, setBlockClinicId] = useState(clinics[0]?.id || 'alriyada');
  const [blockDate, setBlockDate] = useState(new Date().toISOString().slice(0, 10));
  const [blockSlot, setBlockSlot] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [savingBlock, setSavingBlock] = useState(false);

  const clinicMap = useMemo(() => {
    const map = new Map<string, Clinic>();
    clinics.forEach((c) => map.set(c.id, c));
    return map;
  }, [clinics]);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [b, cb, bd] = await Promise.all([
        fetchAdminBookings(token, clinicFilter, statusFilter),
        fetchAdminCallbacks(token),
        fetchBlockedDates(token),
      ]);
      setBookings(b);
      setCallbacks(cb);
      setBlockedDates(bd);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تحميل البيانات.';
      setError(msg);
      if (msg.includes('انتهت الجلسة') || msg.includes('غير مصرح')) {
        sessionStorage.removeItem('clinic_admin_token');
        setToken('');
      }
    } finally {
      setLoading(false);
    }
  }, [token, clinicFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const t = await adminLogin(password);
      sessionStorage.setItem('clinic_admin_token', t);
      setToken(t);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'كلمة المرور غير صحيحة.');
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('clinic_admin_token');
    setToken('');
  }

  async function handleStatusChange(id: number, status: BookingStatus) {
    try {
      const updated = await updateBookingStatus(token, id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث الحالة.');
    }
  }

  async function handleCallbackToggle(cb: CallbackRequest) {
    const nextStatus = cb.status === 'pending' ? 'contacted' : 'pending';
    try {
      const updated = await updateCallbackStatus(token, cb.id, nextStatus);
      setCallbacks((prev) => prev.map((item) => (item.id === cb.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث طلب الاتصال.');
    }
  }

  async function handleAddBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!blockClinicId || !blockDate) return;
    setSavingBlock(true);
    setError(null);
    try {
      const created = await addBlockedDate(token, {
        clinic_id: blockClinicId,
        blocked_date: blockDate,
        blocked_slot: blockSlot || null,
        reason: blockReason.trim() || 'إغلاق يوم / إجازة طارئة',
      });
      setBlockedDates((prev) => [...prev, created]);
      setBlockSlot('');
      setBlockReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ الإغلاق.');
    } finally {
      setSavingBlock(false);
    }
  }

  async function handleRemoveBlock(id: number) {
    try {
      await removeBlockedDate(token, id);
      setBlockedDates((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إزالة الإغلاق.');
    }
  }

  // Login Screen
  if (!token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F2A47] text-teal-300">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-center text-xl font-extrabold text-[#0F2A47]">
            لوحة تحكم العيادة
          </h1>
          <p className="mt-1 text-center text-sm text-slate-500">
            دخول السكرتارية وإدارة مواعيد د. علي الشعافي
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-pass" className="mb-1.5 block text-sm font-bold text-[#0F2A47]">
                كلمة المرور
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2A47] py-3.5 text-sm font-bold text-white transition hover:bg-[#16395F] disabled:opacity-50"
            >
              {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>تسجيل الدخول</span>
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0F2A47]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة لصفحة المرضى</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingCallbacksCount = callbacks.filter((c) => c.status === 'pending').length;
  const selectedBlockClinic = clinicMap.get(blockClinicId);

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-[#0F2A47]"
              aria-label="العودة للرئيسية"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-extrabold text-[#0F2A47]">لوحة تحكم العيادة</h1>
              <p className="text-xs text-slate-500">إدارة الحجوزات وطلبات الاتصال والمواعيد</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">تحديث</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {/* Tabs */}
        <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
              tab === 'bookings'
                ? 'bg-[#0F2A47] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>الحجوزات ({bookings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('callbacks')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
              tab === 'callbacks'
                ? 'bg-[#0F2A47] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <PhoneCall className="h-4 w-4" />
            <span>
              طلبات الاتصال
              {pendingCallbacksCount > 0 ? ` (${pendingCallbacksCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('schedule')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
              tab === 'schedule'
                ? 'bg-[#0F2A47] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <CalendarOff className="h-4 w-4" />
            <span>إغلاق المواعيد</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB 1: BOOKINGS */}
        {tab === 'bookings' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
              <div className="flex-1">
                <label htmlFor="filter-clinic" className="mb-1 block text-xs font-bold text-slate-500">
                  تصفية حسب العيادة
                </label>
                <select
                  id="filter-clinic"
                  value={clinicFilter}
                  onChange={(e) => setClinicFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0F2A47]"
                >
                  <option value="all">جميع العيادات</option>
                  {clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label htmlFor="filter-status" className="mb-1 block text-xs font-bold text-slate-500">
                  تصفية حسب الحالة
                </label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0F2A47]"
                >
                  <option value="all">جميع الحالات</option>
                  <option value="pending">قيد الانتظار</option>
                  <option value="confirmed">مؤكد</option>
                  <option value="completed">مكتمل</option>
                  <option value="cancelled">ملغي</option>
                </select>
              </div>
            </div>

            {bookings.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                لا توجد حجوزات مطابقة للتصفية الحالية.
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.map((booking) => {
                  const clinic = clinicMap.get(booking.clinic_id);
                  const clinicName = clinic?.name || booking.clinic_id;
                  const meta = STATUS_META[booking.status];
                  const waUrl = buildWhatsAppConfirmUrl(booking, clinicName);

                  return (
                    <div
                      key={booking.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold text-[#0F2A47]">
                              {booking.patient_name}
                            </span>
                            <span className="text-xs font-semibold text-slate-500">
                              ({booking.patient_age} سنة)
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                            <span className="font-bold text-teal-800" dir="ltr">
                              {booking.booking_code}
                            </span>
                            <span>•</span>
                            <span>{clinicName}</span>
                            <span>•</span>
                            <span>{booking.visit_type}</span>
                          </div>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 sm:grid-cols-3">
                        <div>
                          <span className="text-slate-500">التاريخ: </span>
                          <span className="font-bold text-[#0F2A47]">
                            {formatDateArabic(booking.appointment_date)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">الوقت: </span>
                          <span className="font-bold text-teal-800">
                            {formatTimeArabic(booking.appointment_time)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">الهاتف: </span>
                          <span className="font-bold text-[#0F2A47]" dir="ltr">
                            {booking.patient_phone}
                          </span>
                        </div>
                      </div>

                      {booking.notes && (
                        <p className="mt-2.5 text-xs text-slate-600">
                          <span className="font-bold text-slate-700">ملاحظات: </span>
                          {booking.notes}
                        </p>
                      )}

                      {booking.attachment_name && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                          <Paperclip className="h-3.5 w-3.5" />
                          <span>مرفق: {booking.attachment_name}</span>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>تأكيد عبر واتساب</span>
                        </a>

                        {booking.status !== 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(booking.id, 'confirmed')}
                            className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
                          >
                            تأكيد الموعد
                          </button>
                        )}
                        {booking.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(booking.id, 'completed')}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                          >
                            تحديد كمكتمل
                          </button>
                        )}
                        {booking.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(booking.id, 'cancelled')}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            إلغاء
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CALLBACKS */}
        {tab === 'callbacks' && (
          <div className="space-y-3">
            {callbacks.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                لا توجد طلبات معاودة اتصال حالياً.
              </div>
            ) : (
              callbacks.map((cb) => (
                <div
                  key={cb.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-base font-extrabold text-[#0F2A47]">{cb.patient_name}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          cb.status === 'contacted'
                            ? 'bg-teal-50 text-teal-800'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {cb.status === 'contacted' ? 'تم التواصل' : 'قيد الانتظار'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-teal-800" dir="ltr">
                      {cb.patient_phone}
                    </p>
                    {cb.clinic_id && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        العيادة المفضلة: {clinicMap.get(cb.clinic_id)?.name || cb.clinic_id}
                      </p>
                    )}
                    {cb.notes && <p className="mt-1 text-xs text-slate-600">{cb.notes}</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${cb.patient_phone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2A47] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#16395F]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>اتصال</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCallbackToggle(cb)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                      <span>{cb.status === 'pending' ? 'تم التواصل' : 'إعادة للانتظار'}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: SCHEDULE BLOCKING */}
        {tab === 'schedule' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleAddBlock}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <h2 className="text-base font-extrabold text-[#0F2A47]">إغلاق يوم / إجازة طارئة</h2>
              <p className="mt-1 text-xs text-slate-500">
                عند إغلاق يوم أو وقت محدد لن يظهر للمرضى كموعد متاح للحجز.
              </p>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="block-clinic" className="mb-1 block text-xs font-bold text-[#0F2A47]">
                    العيادة
                  </label>
                  <select
                    id="block-clinic"
                    value={blockClinicId}
                    onChange={(e) => {
                      setBlockClinicId(e.target.value);
                      setBlockSlot('');
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold"
                  >
                    {clinics.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="block-date" className="mb-1 block text-xs font-bold text-[#0F2A47]">
                    التاريخ
                  </label>
                  <input
                    id="block-date"
                    type="date"
                    required
                    value={blockDate}
                    onChange={(e) => setBlockDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label htmlFor="block-slot" className="mb-1 block text-xs font-bold text-[#0F2A47]">
                    الوقت (اتركه فارغاً لإغلاق اليوم بالكامل)
                  </label>
                  <select
                    id="block-slot"
                    value={blockSlot}
                    onChange={(e) => setBlockSlot(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold"
                  >
                    <option value="">إغلاق اليوم بالكامل</option>
                    {selectedBlockClinic?.slots.map((s) => (
                      <option key={s} value={s}>
                        {formatTimeArabic(s)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="block-reason" className="mb-1 block text-xs font-bold text-[#0F2A47]">
                    السبب (اختياري)
                  </label>
                  <input
                    id="block-reason"
                    type="text"
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="مثال: إجازة طارئة / عملية جراحية"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingBlock}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  {savingBlock ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarOff className="h-4 w-4" />}
                  <span>حفظ الإغلاق</span>
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-base font-extrabold text-[#0F2A47]">الأيام والأوقات المغلقة حالياً</h2>
              {blockedDates.length === 0 ? (
                <p className="mt-6 text-center text-sm text-slate-500">
                  لا توجد أيام أو أوقات مغلقة حالياً.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {blockedDates.map((bd) => (
                    <div
                      key={bd.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="text-xs">
                        <p className="font-extrabold text-[#0F2A47]">
                          {clinicMap.get(bd.clinic_id)?.name || bd.clinic_id}
                        </p>
                        <p className="mt-0.5 font-semibold text-slate-700">
                          {formatDateArabic(bd.blocked_date)} —{' '}
                          {bd.blocked_slot ? formatTimeArabic(bd.blocked_slot) : 'اليوم بالكامل'}
                        </p>
                        {bd.reason && <p className="mt-0.5 text-slate-500">{bd.reason}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveBlock(bd.id)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                        aria-label="إلغاء الإغلاق"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
