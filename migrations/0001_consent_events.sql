-- Consent records. No IP, name, or email columns.
CREATE TABLE IF NOT EXISTS consent_events (
  id TEXT PRIMARY KEY,
  visitor_hash TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  analytics INTEGER NOT NULL,
  marketing INTEGER NOT NULL,
  necessary INTEGER NOT NULL,
  config_version INTEGER NOT NULL,
  source TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_consent_events_recorded_at
  ON consent_events (recorded_at);
