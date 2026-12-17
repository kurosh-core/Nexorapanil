-- NEXORA Control Center - D1 schema (reference).
-- The Worker creates these tables automatically on first request, so you do not need to run this by hand.

CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, role TEXT NOT NULL, pw_hash TEXT NOT NULL, pw_salt TEXT NOT NULL, created_at INTEGER NOT NULL, disabled INTEGER NOT NULL DEFAULT 0);

CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, ts INTEGER NOT NULL);

CREATE INDEX IF NOT EXISTS idx_login_ip ON login_attempts(ip, ts);

CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, detail TEXT);

CREATE TABLE IF NOT EXISTS releases (id INTEGER PRIMARY KEY AUTOINCREMENT, version_code INTEGER UNIQUE NOT NULL, version_name TEXT NOT NULL, release_date INTEGER NOT NULL, notes TEXT, apk_url TEXT, min_android INTEGER NOT NULL DEFAULT 24, status TEXT NOT NULL DEFAULT 'active', is_latest INTEGER NOT NULL DEFAULT 0, msg_fa TEXT, msg_en TEXT, created_at INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS servers (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, country TEXT, flag TEXT, location TEXT, address TEXT NOT NULL, port INTEGER NOT NULL DEFAULT 443, priority INTEGER NOT NULL DEFAULT 100, enabled INTEGER NOT NULL DEFAULT 1, health TEXT NOT NULL DEFAULT 'unknown', latency_ms INTEGER, last_check INTEGER, created_at INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS devices (install_id TEXT PRIMARY KEY, first_seen INTEGER NOT NULL, last_seen INTEGER NOT NULL, version_code INTEGER, version_name TEXT, sdk INTEGER, model TEXT);

CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, install_id TEXT, version_code INTEGER, type TEXT NOT NULL, detail TEXT);

CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts, type);

CREATE TABLE IF NOT EXISTS announcements (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title_fa TEXT, title_en TEXT, body_fa TEXT, body_en TEXT, starts_at INTEGER, ends_at INTEGER, published INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, install_id TEXT, version_code INTEGER, kind TEXT, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', note TEXT);
