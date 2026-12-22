-- PigeonMail shared schema (PostgreSQL). Runs automatically on a fresh volume.
-- Deliberately insecure design for training. Fictional data only.

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  email         TEXT NOT NULL,
  -- Weak storage: unsalted SHA-1 hex. (App2 will add privileged roles.)
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'customer',
  full_name     TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE parcels (
  id                SERIAL PRIMARY KEY,
  tracking_ref      TEXT UNIQUE NOT NULL,
  vendor            TEXT NOT NULL,
  sender_name       TEXT NOT NULL,
  sender_address    TEXT NOT NULL,
  recipient_name    TEXT NOT NULL,
  recipient_address TEXT NOT NULL,
  recipient_email   TEXT,
  contents          TEXT NOT NULL,
  weight_kg         NUMERIC(6,2) NOT NULL,
  declared_value    NUMERIC(10,2),
  status            TEXT NOT NULL DEFAULT 'In transit',
  label_file        TEXT,            -- filename served by the (vulnerable) document endpoint
  created_at        TIMESTAMPTZ NOT NULL
);

CREATE TABLE tracking_events (
  id         SERIAL PRIMARY KEY,
  parcel_id  INTEGER NOT NULL REFERENCES parcels(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  location   TEXT NOT NULL,
  note       TEXT,
  event_time TIMESTAMPTZ NOT NULL
);

-- Public contact / feedback form submissions.
CREATE TABLE feedback (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  email        TEXT NOT NULL,
  tracking_ref TEXT,
  kind         TEXT NOT NULL,       -- 'delay' | 'address-change' | 'complaint' | 'other'
  subject      TEXT NOT NULL,
  message      TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'new',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE subscriptions (
  id         SERIAL PRIMARY KEY,
  parcel_id  INTEGER REFERENCES parcels(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
