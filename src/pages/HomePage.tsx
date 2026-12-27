import { useState } from 'react';
import {
  Activity,
  CalendarCheck,
  ChevronDown,
  Clock,
  ExternalLink,
  HeartPulse,
  MapPin,
  Microscope,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  CheckCircle2,
  Building2,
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
    <div className="min-h-screen bg-slate-50 pb-24 sm:pb-0">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2A47] text-white shadow-sm">
              <Stethoscope className="h-5 w-5 text-teal-300" />
            </div>
            <div>
              <p className="text-base font-extrabold leading-tight text-[#0F2A47]">
                د. علي الشعافي
              </p>
              <p className="text-xs font-medium text-slate-500">
                استشاري أمراض وجراحة المسالك البولية
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCallback}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0F2A47] transition hover:border-teal-300 hover:bg-teal-50/50 sm:text-sm"
            >
              <PhoneCall className="h-4 w-4 text-teal-700" />
              <span>طلب اتصال</span>
            </button>
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="hidden items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 sm:inline-flex"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>احجز موعدك الآن</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero / Doctor Bio */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-[#0F2A47] via-[#13355A] to-[#0E3A4A] text-white">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 py-10 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-200">
                <MapPin className="h-3.5 w-3.5" />
                <span>طرابلس، ليبيا — الحجز الإلكتروني المباشر</span>
              </div>

              <h1 className="text-3xl font-extrabold leading-snug tracking-tight sm:text-4xl">
                د. علي الشعافي
                <span className="mt-1.5 block text-xl font-bold text-teal-300 sm:text-2xl">
                  استشاري أمراض وجراحة المسالك البولية
                </span>
              </h1>

              <p className="font-arabic-body mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
                رعاية طبية متخصصة وتشخيص دقيق لأمراض الكلى والمسالك البولية، تفتيت الحصى،
                المناظير التشخيصية والعلاجية، وجراحات التدخل المحدود في عيادتي بن عاشور وعين زارة.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onStartBooking()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-500 px-6 py-3.5 text-base font-bold text-[#092038] shadow-lg shadow-teal-950/30 transition hover:bg-teal-400 sm:w-auto"
                >
                  <CalendarCheck className="h-5 w-5" />
                  <span>احجز موعدك الآن</span>
                </button>

                <a
                  href="#clinics"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-base font-bold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
                >
                  <MapPin className="h-5 w-5 text-teal-300" />
                  <span>مواقع العيادات والمواعيد</span>
                </a>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/15 pt-6 text-center sm:max-w-lg sm:text-right">
                <div>
                  <p className="text-lg font-extrabold text-teal-300">عيادتان</p>
                  <p className="text-xs text-slate-300">بن عاشور وعين زارة</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-teal-300">حجز فوري</p>
                  <p className="text-xs text-slate-300">خطوات سهلة وسريعة</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-teal-300">تأكيد واتساب</p>
                  <p className="text-xs text-slate-300">تواصل سريع ومباشر</p>
                </div>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-2 shadow-2xl shadow-slate-950/40 backdrop-blur">
                <img
                  src="/dr-ali.jpg"
                  alt="د. علي الشعافي - استشاري أمراض وجراحة المسالك البولية"
                  className="aspect-[4/3] w-full rounded-2xl object-cover object-top md:aspect-[4/4.2]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <div className="mb-8">
          <span className="text-xs font-bold text-teal-700">التخصصات والخدمات الطبية</span>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0F2A47] sm:text-3xl">
            الخدمات الطبية المتخصصة
          </h2>
          <p className="font-arabic-body mt-2 text-sm text-slate-600 sm:text-base">
            نقدم رعاية شاملة لمختلف حالات المسالك البولية وفق أحدث المعايير الطبية.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-300 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 transition group-hover:bg-teal-100">
                <ServiceIcon name={service.icon} />
              </div>
              <h3 className="text-lg font-bold text-[#0F2A47]">{service.title}</h3>
              <p className="font-arabic-body mt-2 text-sm leading-relaxed text-slate-600">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Clinic Locations & Hours */}
      <section id="clinics" className="border-y border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-8">
            <span className="text-xs font-bold text-teal-700">طرابلس، ليبيا</span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0F2A47] sm:text-3xl">
              مواقع العيادات ومواعيد العمل
            </h2>
            <p className="font-arabic-body mt-2 text-sm text-slate-600 sm:text-base">
              اختر العيادة الأقرب إليك واحجز موعدك المناسب بكل سهولة.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {clinics.map((clinic) => (
              <div
                key={clinic.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition hover:border-teal-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2A47] text-teal-300">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-[#0F2A47]">{clinic.name}</h3>
                        <span className="inline-block rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                          {clinic.area}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-sm text-slate-700">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                      <span>{clinic.address}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                      <span className="font-semibold text-[#0F2A47]">{clinic.hours_summary}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onStartBooking(clinic.id)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2A47] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#16395F]"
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
            ))}
          </div>

          {/* Callback Banner for Older Patients */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/80 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0F2A47]">
                  تفضل أن نتصل بك لتحديد الموعد؟
                </h3>
                <p className="font-arabic-body mt-0.5 text-sm text-slate-600">
                  اترك اسمك ورقم هاتفك وستتواصل معك سكرتارية العيادة لمساعدتك في الحجز.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCallback}
              className="w-full shrink-0 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-800 sm:w-auto"
            >
              طلب معاودة اتصال
            </button>
          </div>
        </div>
      </section>

      {/* Patient Prep & FAQ */}
      <section id="faq" className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <div className="mb-8">
          <span className="text-xs font-bold text-teal-700">معلومات تهم المريض</span>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0F2A47] sm:text-3xl">
            تعليمات ما قبل الزيارة والأسئلة الشائعة
          </h2>
        </div>

        <div className="space-y-3">
          {PREP_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-2.5 text-sm font-bold text-[#0F2A47] sm:text-base">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" />
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-teal-700' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="font-arabic-body border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:text-right">
          <div>
            <p className="text-sm font-bold text-[#0F2A47]">
              عيادة د. علي الشعافي — استشاري أمراض وجراحة المسالك البولية
            </p>
            <p className="mt-1 text-xs text-slate-500">طرابلس، ليبيا • جميع الحقوق محفوظة</p>
          </div>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="text-xs font-semibold text-slate-400 underline-offset-4 transition hover:text-[#0F2A47] hover:underline"
          >
            لوحة تحكم العيادة
          </button>
        </div>
      </footer>

      {/* Mobile Sticky CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:hidden">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onStartBooking()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2A47] py-3 text-sm font-bold text-white shadow-sm"
          >
            <CalendarCheck className="h-4 w-4 text-teal-300" />
            <span>احجز موعدك الآن</span>
          </button>
          <button
            type="button"
            onClick={onOpenCallback}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-800"
          >
            <PhoneCall className="h-4 w-4" />
            <span>اتصال</span>
          </button>
        </div>
      </div>
    </div>
  );
}
