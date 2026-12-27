-- Cloudflare D1 Schema for Dr. Ali Al-Shaafi Urology Clinic Booking App
-- Apply locally:  npx wrangler d1 execute dr-ali-clinic-db --local --file=./schema.sql
-- Apply remotely: npx wrangler d1 execute dr-ali-clinic-db --remote --file=./schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS clinics (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  maps_url TEXT NOT NULL,
  phone TEXT NOT NULL,
  hours_summary TEXT NOT NULL,
  working_days TEXT NOT NULL, -- JSON array of JS weekday numbers (0=Sun .. 6=Sat)
  slots_json TEXT NOT NULL,   -- JSON array of HH:MM 24h time slots
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_code TEXT NOT NULL UNIQUE,
  clinic_id TEXT NOT NULL,
  visit_type TEXT NOT NULL,
  appointment_date TEXT NOT NULL, -- YYYY-MM-DD
  appointment_time TEXT NOT NULL, -- HH:MM
  patient_name TEXT NOT NULL,
  patient_age INTEGER NOT NULL,
  patient_phone TEXT NOT NULL,
  notes TEXT,
  attachment_key TEXT,
  attachment_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_bookings_clinic_date
  ON bookings(clinic_id, appointment_date);

CREATE INDEX IF NOT EXISTS idx_bookings_status
  ON bookings(status);

CREATE TABLE IF NOT EXISTS blocked_dates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id TEXT NOT NULL,
  blocked_date TEXT NOT NULL, -- YYYY-MM-DD
  blocked_slot TEXT,          -- NULL means entire day is blocked; otherwise HH:MM
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_blocked_dates_clinic_date
  ON blocked_dates(clinic_id, blocked_date);

CREATE TABLE IF NOT EXISTS callback_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_name TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  clinic_id TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS attachments (
  key TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
