-- Add is_deleted flag to user_games
ALTER TABLE user_games ADD COLUMN is_deleted boolean NOT NULL DEFAULT FALSE;

-- Garante que ao fazer upsert, o registro é reativado (is_deleted = false)
-- Exemplo de uso no Supabase:
-- insert into user_games (user_id, game_id, ...) values (...) on conflict (user_id, game_id) do update set is_deleted = false;
