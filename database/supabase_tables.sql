-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.avatars (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  url text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  is_premium boolean DEFAULT false,
  coin_price integer DEFAULT 0,
  CONSTRAINT avatars_pkey PRIMARY KEY (id)
);

CREATE TABLE public.games (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  thumbnail text,
  release_year integer,
  summary text,
  category text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT games_pkey PRIMARY KEY (id)
);

CREATE TABLE public.user_games (
  user_id uuid NOT NULL,
  game_id uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  game_level integer DEFAULT 1,
  status USER-DEFINED,
  is_favorite boolean DEFAULT false,
  CONSTRAINT user_games_pkey PRIMARY KEY (user_id, game_id),
  CONSTRAINT user_games_game_id_fkey FOREIGN KEY (game_id) REFERENCES public.games(id),
  CONSTRAINT user_games_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);

CREATE TABLE public.users (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tag text NOT NULL UNIQUE,
  created_at timestamp with time zone DEFAULT now(),
  email text NOT NULL UNIQUE,
  avatar_id uuid,
  bio text,
  level integer DEFAULT 1,
  total_xp integer DEFAULT 0,
  total_coins integer DEFAULT 0,
  total_gems integer DEFAULT 0,
  last_login_at timestamp with time zone,
  country_code text,
  is_admin boolean DEFAULT false,
  is_active boolean DEFAULT true,
  twitter_link text,
  twitch_link text,
  youtube_link text,
  instagram_link text,
  discord_link text,
  mastodon_link text,
  bluesky_link text,
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_avatar_id_fkey FOREIGN KEY (avatar_id) REFERENCES public.avatars(id)
);