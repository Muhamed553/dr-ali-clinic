import { useState } from 'react';
import {
  Activity,
  Award,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  HeartPulse,
  Lock,
  MapPin,
  Microscope,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { PREP_FAQS, SERVICES, type Clinic } from '../lib/types';

interface HomePageProps {
  clinics: Clinic[];
  onStartBooking: (clinicId?: string) => void;
  onOpenCallback: () => void;
  onNavigateAdmin: () => void;
}

function ServiceIcon({ name }: { name: string }) {
  const cls = 'h-6 w-6 text-teal-700';
  switch (name) {
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'heart':
      return <HeartPulse className={cls} />;
    case 'microscope':
      return <Microscope className={cls} />;
    case 'activity':
      return <Activity className={cls} />;
    default:
      return <Stethoscope className={cls} />;
  }
}

export function HomePage({
  clinics,
  onStartBooking,
  onOpenCallback,
  onNavigateAdmin,
}: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#f6f8fb] pb-24 sm:pb-0">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B2340] to-[#13426B] text-white shadow-sm ring-1 ring-slate-900/5">
              <Stethoscope className="h-5 w-5 text-teal-300" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold leading-tight text-[#0B2340] sm:text-base">
                د. علي الشعافي
              </p>
              <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
                استشاري أمراض وجراحة المسالك البولية
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-bold text-slate-600 md:flex">
            <a href="#services" className="transition hover:text-[#0B2340]">
              الخدمات الطبية
            </a>
            <a href="#clinics" className="transition hover:text-[#0B2340]">
              العيادات والمواعيد
            </a>
            <a href="#faq" className="transition hover:text-[#0B2340]">
              الأسئلة الشائعة
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCallback}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B2340] shadow-2xs transition hover:border-teal-300 hover:bg-teal-50/60 sm:px-3.5 sm:text-sm"
            >
              <PhoneCall className="h-4 w-4 text-teal-700" />
              <span>طلب اتصال</span>
            </button>
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="hidden items-center gap-1.5 rounded-xl bg-[#0B2340] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#143963] sm:inline-flex"
            >
              <CalendarCheck className="h-4 w-4 text-teal-300" />
              <span>احجز موعدك الآن</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero / Doctor Bio */}
      <section className="hero-grid-bg relative overflow-hidden text-white">
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Text Column */}
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-teal-200 backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-teal-300" />
                <span>طرابلس، ليبيا — الحجز الإلكتروني المباشر</span>
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
                د. علي الشعافي
                <span className="mt-2 block text-lg font-bold text-teal-300 sm:text-2xl">
                  استشاري أمراض وجراحة المسالك البولية
                </span>
              </h1>

              <p className="font-arabic-body mt-4 max-w-xl text-sm leading-relaxed text-slate-200/95 sm:text-base lg:text-lg">
                رعاية طبية متخصصة وتشخيص دقيق لأمراض الكلى والمسالك البولية، تفتيت الحصى،
                المناظير التشخيصية والعلاجية، وجراحات التدخل المحدود في عيادتي بن عاشور وعين زارة.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onStartBooking()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-400 px-6 py-3.5 text-sm font-extrabold text-[#071A2F] shadow-lg shadow-teal-950/35 transition hover:-translate-y-0.5 hover:bg-teal-300 sm:w-auto sm:px-7 sm:text-base"
                >
                  <CalendarCheck className="h-5 w-5" />
                  <span>احجز موعدك الآن</span>
                </button>

                <a
                  href="#clinics"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15 sm:w-auto sm:text-base"
                >
                  <MapPin className="h-5 w-5 text-teal-300" />
                  <span>مواقع العيادات والمواعيد</span>
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/15 pt-6 sm:max-w-lg">
                <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                  <p className="text-base font-extrabold text-teal-300 sm:text-lg">عيادتان</p>
                  <p className="mt-0.5 text-[11px] text-slate-300 sm:text-xs">بن عاشور وعين زارة</p>
                </div>
                <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                  <p className="text-base font-extrabold text-teal-300 sm:text-lg">حجز فوري</p>
                  <p className="mt-0.5 text-[11px] text-slate-300 sm:text-xs">خطوات سهلة وسريعة</p>
                </div>
                <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                  <p className="text-base font-extrabold text-teal-300 sm:text-lg">تأكيد واتساب</p>
                  <p className="mt-0.5 text-[11px] text-slate-300 sm:text-xs">تواصل سريع ومباشر</p>
                </div>
              </div>
            </div>

            {/* Portrait Column */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-2 shadow-2xl shadow-slate-950/50 backdrop-blur-sm">
                  <img
                    src="/dr-ali.jpg"
                    alt="د. علي الشعافي - استشاري أمراض وجراحة المسالك البولية"
                    className="aspect-[4/3] w-full rounded-2xl object-cover object-top sm:aspect-[4/3.6]"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#081B30]/85 px-4 py-3 text-xs backdrop-blur-md">
                  <div className="flex items-center gap-2 text-teal-200">
                    <Award className="h-4 w-4 shrink-0 text-teal-300" />
                    <span className="font-bold">استشاري المسالك البولية والمناظير</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    متاح للحجز
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars Strip */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-slate-100 px-4 sm:grid-cols-3 sm:divide-x sm:divide-x-reverse sm:divide-y-0 sm:px-6">
          <div className="flex items-center gap-3.5 py-4 sm:px-4 sm:first:pr-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#0B2340]">تشخيص وعلاج متقدم</p>
              <p className="text-xs text-slate-500">أحدث بروتوكولات المناظير وتفتيت الحصى</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 py-4 sm:px-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#0B2340]">خصوصية وسرية تامة</p>
              <p className="text-xs text-slate-500">اهتمام كامل براحة المريض وخصوصية ملفه</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 py-4 sm:px-4 sm:last:pl-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#0B2340]">مواعيد منظمة بدون انتظار طويل</p>
              <p className="text-xs text-slate-500">اختر وقتك المناسب مسبقاً بكل يسر</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section — Balanced 5-card grid (3 top + 2 bottom on desktop) */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 ring-1 ring-teal-200/70">
            التخصصات والخدمات الطبية
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-[#0B2340] sm:text-3xl">
            الخدمات الطبية المتخصصة
          </h2>
          <p className="font-arabic-body mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            نقدم رعاية شاملة ومتكاملة لمختلف أمراض وجراحة المسالك البولية وفق أحدث المعايير الطبية.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          {SERVICES.map((service, index) => (
            <div
              key={service.title}
              className={`group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md ${
                index < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
              }`}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-sky-50 ring-1 ring-teal-100 transition group-hover:from-teal-100 group-hover:to-teal-50">
                <ServiceIcon name={service.icon} />
              </div>
              <h3 className="text-lg font-extrabold text-[#0B2340]">{service.title}</h3>
              <p className="font-arabic-body mt-2 text-sm leading-relaxed text-slate-600">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Clinic Locations & Hours */}
      <section id="clinics" className="border-y border-slate-200/80 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#0B2340]">
              طرابلس، ليبيا
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-[#0B2340] sm:text-3xl">
              مواقع العيادات ومواعيد العمل
            </h2>
            <p className="font-arabic-body mt-2 text-sm text-slate-600 sm:text-base">
              اختر العيادة الأقرب إليك واحجز موعدك المناسب مباشرة.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {clinics.map((clinic) => (
              <div
                key={clinic.id}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-[#f8fafc] shadow-xs transition hover:border-teal-300 hover:shadow-md"
              >
                <div className="h-1.5 w-full bg-gradient-to-l from-[#0B2340] to-teal-500" />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0B2340] text-teal-300 shadow-xs">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-lg font-extrabold text-[#0B2340]">{clinic.name}</h3>
                          <span className="mt-1 inline-block rounded-full bg-teal-100/80 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                            {clinic.area}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3 rounded-2xl border border-slate-200/70 bg-white p-4 text-sm text-slate-700">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                        <span className="leading-relaxed">{clinic.address}</span>
                      </div>
                      <div className="flex items-start gap-2.5 border-t border-slate-100 pt-3">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                        <span className="font-bold text-[#0B2340]">{clinic.hours_summary}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onStartBooking(clinic.id)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B2340] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#143963]"
                    >
                      <CalendarCheck className="h-4 w-4 text-teal-300" />
                      <span>احجز في هذه العيادة</span>
                    </button>
                    <a
                      href={clinic.maps_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-teal-400 hover:text-teal-800"
                    >
                      <span>خرائط جوجل</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Callback Banner for Older Patients */}
          <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl border border-teal-200/80 bg-gradient-to-l from-teal-50 via-white to-sky-50/70 p-6 shadow-xs sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0B2340] sm:text-lg">
                  تفضل أن نتصل بك لتحديد الموعد؟
                </h3>
                <p className="font-arabic-body mt-1 text-sm text-slate-600">
                  اترك اسمك ورقم هاتفك وستتواصل معك سكرتارية العيادة لمساعدتك في تنسيق الموعد.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCallback}
              className="w-full shrink-0 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800 sm:w-auto"
            >
              طلب معاودة اتصال
            </button>
          </div>
        </div>
      </section>

      {/* Patient Prep & FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 ring-1 ring-teal-200/70">
            معلومات تهم المريض
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-[#0B2340] sm:text-3xl">
            تعليمات ما قبل الزيارة والأسئلة الشائعة
          </h2>
        </div>

        <div className="space-y-3">
          {PREP_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border bg-white transition ${
                  isOpen ? 'border-teal-300 shadow-sm' : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-3 text-sm font-bold text-[#0B2340] sm:text-base">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${isOpen ? 'text-teal-600' : 'text-slate-400'}`}
                    />
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-teal-700' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="font-arabic-body border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-right">
          <div>
            <p className="text-sm font-extrabold text-[#0B2340]">
              عيادة د. علي الشعافي — استشاري أمراض وجراحة المسالك البولية
            </p>
            <p className="mt-1 text-xs text-slate-500">طرابلس، ليبيا • جميع الحقوق محفوظة</p>
          </div>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="text-xs font-semibold text-slate-400 underline-offset-4 transition hover:text-[#0B2340] hover:underline"
          >
            لوحة تحكم العيادة
          </button>
        </div>
      </footer>

      {/* Mobile Sticky CTA Bar */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 px-3 pt-2.5 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur-md sm:hidden">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onStartBooking()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B2340] py-3 text-sm font-extrabold text-white shadow-xs active:scale-[0.99]"
          >
            <CalendarCheck className="h-4 w-4 text-teal-300" />
            <span>احجز موعدك الآن</span>
          </button>
          <button
            type="button"
            onClick={onOpenCallback}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-900 active:scale-[0.99]"
          >
            <PhoneCall className="h-4 w-4 text-teal-700" />
            <span>اتصال</span>
          </button>
        </div>
      </div>
    </div>
  );
}
