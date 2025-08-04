-- Migration: Remove id column and set composite primary key on user_avatars
ALTER TABLE user_avatars DROP CONSTRAINT IF EXISTS user_avatars_pkey;
ALTER TABLE user_avatars DROP COLUMN IF EXISTS id;
ALTER TABLE user_avatars ADD PRIMARY KEY (user_id, avatar_id);
-- Remove UNIQUE constraint if exists (now covered by PK)
ALTER TABLE user_avatars DROP CONSTRAINT IF EXISTS user_avatars_user_id_avatar_id_key;
