import type {
  BlockedDate,
  Booking,
  BookingStatus,
  CallbackRequest,
  Clinic,
  SlotsResponse,
} from './types';

async function handleResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.');
  }
  return data;
}

export async function fetchClinics(): Promise<Clinic[]> {
  const res = await fetch('/api/clinics');
  const data = await handleResponse<{ clinics: Clinic[] }>(res);
  return data.clinics;
}

export async function fetchSlots(clinicId: string, date: string): Promise<SlotsResponse> {
  const res = await fetch(
    `/api/slots?clinicId=${encodeURIComponent(clinicId)}&date=${encodeURIComponent(date)}`
  );
  return handleResponse<SlotsResponse>(res);
}

export async function uploadAttachment(file: File): Promise<{
  key: string;
  name: string;
  storage: string;
}> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    body: form,
  });
  return handleResponse<{ key: string; name: string; storage: string }>(res);
}

export async function createBooking(payload: {
  clinic_id: string;
  visit_type: string;
  appointment_date: string;
  appointment_time: string;
  patient_name: string;
  patient_age: number;
  patient_phone: string;
  notes?: string;
  attachment_key?: string | null;
  attachment_name?: string | null;
}): Promise<Booking> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse<{ booking: Booking }>(res);
  return data.booking;
}

export async function createCallbackRequest(payload: {
  patient_name: string;
  patient_phone: string;
  clinic_id?: string | null;
  notes?: string;
}): Promise<CallbackRequest> {
  const res = await fetch('/api/callbacks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse<{ callback: CallbackRequest }>(res);
  return data.callback;
}

export async function adminLogin(password: string): Promise<string> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await handleResponse<{ token: string }>(res);
  return data.token;
}

function authHeaders(token: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchAdminBookings(
  token: string,
  clinicId = 'all',
  status = 'all'
): Promise<Booking[]> {
  const params = new URLSearchParams();
  if (clinicId !== 'all') params.set('clinicId', clinicId);
  if (status !== 'all') params.set('status', status);
  const res = await fetch(`/api/admin/bookings?${params.toString()}`, {
    headers: authHeaders(token),
  });
  const data = await handleResponse<{ bookings: Booking[] }>(res);
  return data.bookings;
}

export async function updateBookingStatus(
  token: string,
  id: number,
  status: BookingStatus
): Promise<Booking> {
  const res = await fetch(`/api/admin/bookings/${id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  const data = await handleResponse<{ booking: Booking }>(res);
  return data.booking;
}

export async function fetchAdminCallbacks(token: string): Promise<CallbackRequest[]> {
  const res = await fetch('/api/admin/callbacks', {
    headers: authHeaders(token),
  });
  const data = await handleResponse<{ callbacks: CallbackRequest[] }>(res);
  return data.callbacks;
}

export async function updateCallbackStatus(
  token: string,
  id: number,
  status: 'pending' | 'contacted'
): Promise<CallbackRequest> {
  const res = await fetch(`/api/admin/callbacks/${id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  const data = await handleResponse<{ callback: CallbackRequest }>(res);
  return data.callback;
}

export async function fetchBlockedDates(token: string): Promise<BlockedDate[]> {
  const res = await fetch('/api/admin/blocked-dates', {
    headers: authHeaders(token),
  });
  const data = await handleResponse<{ blockedDates: BlockedDate[] }>(res);
  return data.blockedDates;
}

export async function addBlockedDate(
  token: string,
  payload: {
    clinic_id: string;
    blocked_date: string;
    blocked_slot?: string | null;
    reason?: string;
  }
): Promise<BlockedDate> {
  const res = await fetch('/api/admin/blocked-dates', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await handleResponse<{ blockedDate: BlockedDate }>(res);
  return data.blockedDate;
}

export async function removeBlockedDate(token: string, id: number): Promise<void> {
  const res = await fetch(`/api/admin/blocked-dates/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await handleResponse<{ ok: boolean }>(res);
}
