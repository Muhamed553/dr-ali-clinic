import { useEffect, useState } from 'react';
import { CallbackDrawer } from './components/CallbackDrawer';
import { fetchClinics } from './lib/api';
import type { Clinic } from './lib/types';
import { AdminPage } from './pages/AdminPage';
import { BookingPage } from './pages/BookingPage';
import { HomePage } from './pages/HomePage';

const FALLBACK_CLINICS: Clinic[] = [
  {
    id: 'alriyada',
    name: 'مركز الريادة التخصصي',
    area: 'تاجوراء',
    address: 'تاجوراء - بئر الأسطى ميلاد، طرابلس',
    maps_url:
      'https://maps.google.com/?q=مركز+الريادة+التخصصي+تاجوراء+بئر+الأسطى+ميلاد+طرابلس',
    phone: '0912345678',
    hours_summary: 'السبت، الإثنين، الأربعاء | 4:00 مساءً - 8:00 مساءً',
    working_days: [6, 1, 3],
    slots: ['16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'],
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
    working_days: [0, 2, 4],
    slots: ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'],
  },
];

type RoutePath = '/' | '/book' | '/admin';

function resolvePath(pathname: string): RoutePath {
  if (pathname.startsWith('/admin')) return '/admin';
  if (pathname.startsWith('/book')) return '/book';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<RoutePath>(() => resolvePath(window.location.pathname));
  const [clinics, setClinics] = useState<Clinic[]>(FALLBACK_CLINICS);
  const [selectedClinicId, setSelectedClinicId] = useState<string | undefined>(undefined);
  const [callbackOpen, setCallbackOpen] = useState(false);

  useEffect(() => {
    fetchClinics()
      .then((list) => {
        if (list.length > 0) setClinics(list);
      })
      .catch(() => {
        // Keep fallback clinics if API is unreachable during static preview
      });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(resolvePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigate(path: RoutePath) {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStartBooking(clinicId?: string) {
    setSelectedClinicId(clinicId);
    navigate('/book');
  }

  return (
    <>
      {route === '/' && (
        <HomePage
          clinics={clinics}
          onStartBooking={handleStartBooking}
          onOpenCallback={() => setCallbackOpen(true)}
          onNavigateAdmin={() => navigate('/admin')}
        />
      )}

      {route === '/book' && (
        <BookingPage
          clinics={clinics}
          initialClinicId={selectedClinicId}
          onBackHome={() => navigate('/')}
        />
      )}

      {route === '/admin' && (
        <AdminPage clinics={clinics} onBackHome={() => navigate('/')} />
      )}

      <CallbackDrawer
        open={callbackOpen}
        clinics={clinics}
        onClose={() => setCallbackOpen(false)}
      />
    </>
  );
}

export default App;
