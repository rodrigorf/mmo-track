-- Migration: create user_avatars table for tracking purchased avatars
CREATE TABLE IF NOT EXISTS user_avatars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  avatar_id uuid NOT NULL REFERENCES avatars(id) ON DELETE CASCADE,
  bought_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, avatar_id)
);
