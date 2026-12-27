-- FitmentBench 90 天只读脱敏适配表简报记录表（仅存账号哈希，不存原始邮箱）
CREATE TABLE IF NOT EXISTS fitment_shares (
  id TEXT PRIMARY KEY,
  owner_hash TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  team_label TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_fitment_shares_owner_created
  ON fitment_shares (owner_hash, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_fitment_shares_expires
  ON fitment_shares (expires_at);
