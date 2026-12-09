-- PersianGPT identity, entitlement, and metering foundation.
-- DRAFT ONLY: this migration is NOT applied and no D1 database is configured.
-- Apply only after selecting the operating entity, identity method, retention policy,
-- and target Cloudflare environment.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email_normalized TEXT UNIQUE,
  email_verified_at TEXT,
  market TEXT NOT NULL DEFAULT 'undecided'
    CHECK (market IN ('iran', 'international', 'undecided')),
  created_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_expiry
  ON sessions(user_id, expires_at);

CREATE TABLE IF NOT EXISTS entitlements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL CHECK (plan_code IN ('free', 'plus', 'pro')),
  status TEXT NOT NULL CHECK (status IN ('active', 'trialing', 'past_due', 'cancelled', 'expired', 'suspended')),
  market TEXT NOT NULL CHECK (market IN ('iran', 'international')),
  billing_provider TEXT,
  provider_customer_ref TEXT,
  provider_subscription_ref TEXT,
  current_period_start TEXT,
  current_period_end TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_entitlements_user_status
  ON entitlements(user_id, status, current_period_end);

CREATE UNIQUE INDEX IF NOT EXISTS idx_entitlements_provider_subscription
  ON entitlements(billing_provider, provider_subscription_ref)
  WHERE billing_provider IS NOT NULL AND provider_subscription_ref IS NOT NULL;

CREATE TABLE IF NOT EXISTS usage_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL UNIQUE,
  model_id TEXT NOT NULL,
  input_units INTEGER NOT NULL DEFAULT 0 CHECK (input_units >= 0),
  output_units INTEGER NOT NULL DEFAULT 0 CHECK (output_units >= 0),
  outcome TEXT NOT NULL CHECK (outcome IN ('succeeded', 'failed', 'rejected')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_usage_user_time
  ON usage_events(user_id, created_at);

CREATE TABLE IF NOT EXISTS billing_events (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_sha256 TEXT NOT NULL,
  received_at TEXT NOT NULL,
  processed_at TEXT,
  processing_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (processing_status IN ('pending', 'processed', 'ignored', 'failed')),
  UNIQUE(provider, provider_event_id)
);

CREATE INDEX IF NOT EXISTS idx_billing_events_status_time
  ON billing_events(processing_status, received_at);
