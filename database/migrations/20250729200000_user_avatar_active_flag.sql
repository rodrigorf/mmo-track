-- Migration: Remove avatar_id from users and add is_active to user_avatars
ALTER TABLE users DROP COLUMN IF EXISTS avatar_id;
ALTER TABLE user_avatars ADD COLUMN is_active boolean NOT NULL DEFAULT false;
-- Garante que só pode haver um avatar ativo por usuário
CREATE UNIQUE INDEX IF NOT EXISTS user_avatars_one_active_per_user ON user_avatars(user_id) WHERE is_active;
