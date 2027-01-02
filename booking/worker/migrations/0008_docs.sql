-- 予約管理で編集する読みもの（いまは OTA掲載情報マスター＝slug 'master' だけ）。
-- 本文は Markdown。保存するたびに docs_history に前の版を残す
CREATE TABLE IF NOT EXISTS docs (
  slug TEXT PRIMARY KEY,
  body TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS docs_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  body TEXT NOT NULL,
  saved_at TEXT NOT NULL,
  saved_by TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS docs_history_slug ON docs_history (slug, id);
