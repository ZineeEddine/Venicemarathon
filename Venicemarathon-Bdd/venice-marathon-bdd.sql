-- =====================================================================
-- RUNNING APP - Schéma PostgreSQL (Supabase)
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS citext;    -- email insensible à la casse

-- ---------------------------------------------------------------------
-- Fonction utilitaire : mise à jour automatique de updated_at
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================================
-- PARTIE 1 : AUTHENTIFICATION
-- =====================================================================

-- ---------------------------------------------------------------------
-- users : comptes utilisateurs
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  email          CITEXT       NOT NULL UNIQUE,
  password_hash  TEXT         NOT NULL,            -- bcrypt / argon2, jamais le mot de passe en clair
  display_name   VARCHAR(50)  NOT NULL,
  last_login_at  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CONSTRAINT users_email_format_chk CHECK (position('@' IN email) > 1)
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- auth_sessions : sessions de connexion (JWT valable 30 jours)
-- Le JWT contient l'id de cette ligne (claim "sid").
-- Logout = revoked_at renseigné. Une session est valide si :
--   revoked_at IS NULL AND expires_at > now()
-- ---------------------------------------------------------------------
CREATE TABLE auth_sessions (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_agent   TEXT,
  ip_address   INET,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  expires_at   TIMESTAMPTZ  NOT NULL DEFAULT (now() + INTERVAL '30 days'),
  revoked_at   TIMESTAMPTZ,
  CONSTRAINT auth_sessions_expiry_chk CHECK (expires_at > created_at)
);

CREATE INDEX idx_auth_sessions_user_id ON auth_sessions(user_id);
CREATE INDEX idx_auth_sessions_active
  ON auth_sessions(user_id, expires_at) WHERE revoked_at IS NULL;

-- ---------------------------------------------------------------------
-- password_reset_tokens : forgot-password / reset
-- On stocke uniquement le HASH du token (le token brut est envoyé par mail).
-- ---------------------------------------------------------------------
CREATE TABLE password_reset_tokens (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT         NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ  NOT NULL DEFAULT (now() + INTERVAL '1 hour'),
  used_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CONSTRAINT password_reset_expiry_chk CHECK (expires_at > created_at)
);

CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);

-- =====================================================================
-- PARTIE 2 : SESSIONS DE SPORT (RUNS)
-- =====================================================================

-- ---------------------------------------------------------------------
-- runs : une session de course
-- ---------------------------------------------------------------------
CREATE TABLE runs (
  id           UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        VARCHAR(100),
  status       VARCHAR(20)    NOT NULL DEFAULT 'in_progress',
  started_at   TIMESTAMPTZ    NOT NULL,
  ended_at     TIMESTAMPTZ,
  distance_m   NUMERIC(10,2)  NOT NULL DEFAULT 0,   -- distance totale en mètres
  duration_s   INTEGER        NOT NULL DEFAULT 0,   -- durée en mouvement, en secondes
  avg_speed_mps NUMERIC(6,3),                       -- vitesse moyenne (m/s)
  calories_kcal INTEGER,
  created_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ    NOT NULL DEFAULT now(),
  CONSTRAINT runs_status_chk   CHECK (status IN ('in_progress', 'completed', 'cancelled')),
  CONSTRAINT runs_dates_chk    CHECK (ended_at IS NULL OR ended_at >= started_at),
  CONSTRAINT runs_distance_chk CHECK (distance_m >= 0),
  CONSTRAINT runs_duration_chk CHECK (duration_s >= 0)
);

CREATE INDEX idx_runs_user_started ON runs(user_id, started_at DESC);

CREATE TRIGGER trg_runs_updated_at
  BEFORE UPDATE ON runs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- run_points : points GPS d'une course (pour afficher le tracé côté front)
-- seq = ordre du point dans la course (0, 1, 2, ...)
-- ---------------------------------------------------------------------
CREATE TABLE run_points (
  id            BIGINT            GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  run_id        UUID              NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
  seq           INTEGER           NOT NULL,
  recorded_at   TIMESTAMPTZ       NOT NULL,
  latitude      DOUBLE PRECISION  NOT NULL,
  longitude     DOUBLE PRECISION  NOT NULL,
  altitude_m    REAL,
  accuracy_m    REAL,
  speed_mps     REAL,
  CONSTRAINT run_points_lat_chk  CHECK (latitude  BETWEEN -90  AND 90),
  CONSTRAINT run_points_lng_chk  CHECK (longitude BETWEEN -180 AND 180),
  CONSTRAINT run_points_seq_chk  CHECK (seq >= 0),
  CONSTRAINT run_points_run_seq_uq UNIQUE (run_id, seq)
);

CREATE INDEX idx_run_points_run_time ON run_points(run_id, recorded_at);

-- =====================================================================
-- SÉCURITÉ : Supabase expose le schéma public via son API REST.
-- On active RLS sans aucune policy : personne ne peut lire/écrire via
-- la clé anon/publique. Seule notre API Node (connexion Postgres directe
-- avec le rôle postgres) accède aux données.
-- =====================================================================
ALTER TABLE users                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_sessions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE runs                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE run_points            ENABLE ROW LEVEL SECURITY;

COMMIT;

-- supprime les courses de test non terminées (elles violeraient la nouvelle contrainte)
DELETE FROM runs WHERE status <> 'completed';

ALTER TABLE runs DROP CONSTRAINT runs_status_chk;
ALTER TABLE runs ADD CONSTRAINT runs_status_chk CHECK (status = 'completed');
ALTER TABLE runs ALTER COLUMN status SET DEFAULT 'completed';

DROP TABLE IF EXISTS run_points;

COMMIT;
