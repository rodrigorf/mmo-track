-- MMOTrack: complete database setup for a NEW, EMPTY Supabase project.
--
-- Local: "npm run db:start" runs this file for you. Do not edit anything.
--
-- Hosted project:
-- 1. Replace the URL below with your project URL (https://abcd.supabase.co).
-- 2. Run this whole file in the Supabase SQL Editor.
-- 3. Upload the images in supabase/avatars/ to the "mmo-track" Storage bucket.
--
-- It runs in one transaction: if anything fails, nothing is changed.
-- Do not run the files in database/migrations/ afterwards: they are included.

begin;

select set_config('mmotrack.supabase_url', 'http://127.0.0.1:54321', true);

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create type public.game_status as enum ('Playing', 'AlreadyPlayed', 'WantToPlay');

create table public.countries (
  countrycode text primary key,
  countryname text not null
);

create table public.games (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  thumbnail text,
  release_year integer,
  summary text,
  category text,
  level_max integer check (level_max between 0 and 1000000),
  created_at timestamptz not null default now()
);

create table public.avatars (
  id uuid primary key default gen_random_uuid(),
  url text not null unique,
  is_premium boolean not null default false,
  coin_price integer not null default 0 check (coin_price >= 0),
  created_at timestamptz not null default now()
);

-- One row per Supabase Auth user, with the same id.
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  tag text not null unique,
  email text, -- always null, see clear_user_email below
  country_code text,
  level integer not null default 1,
  total_xp integer not null default 0,
  total_coins integer not null default 0,
  total_gems integer not null default 0,
  last_login_at timestamptz,
  is_active boolean not null default true,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_games (
  user_id uuid not null references public.users (id) on delete cascade,
  game_id uuid not null references public.games (id) on delete cascade,
  game_level integer not null default 1 check (game_level >= 1),
  status public.game_status,
  is_favorite boolean not null default false,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id)
);

create table public.user_avatars (
  user_id uuid not null references public.users (id) on delete cascade,
  avatar_id uuid not null references public.avatars (id) on delete cascade,
  is_active boolean not null default false,
  bought_at timestamptz not null default now(),
  primary key (user_id, avatar_id)
);

-- At most one active avatar per user.
create unique index user_avatars_one_active_per_user
  on public.user_avatars (user_id) where is_active;
create index users_country_code_idx on public.users (country_code);
create index user_games_game_id_idx on public.user_games (game_id);
create index user_avatars_avatar_id_idx on public.user_avatars (avatar_id);

-- Every signed-in user can read public.users (ranking and profiles), so the
-- email the app sends is discarded here. It stays private in auth.users.
create function public.clear_user_email()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.email := null;
  return new;
end $$;

create trigger clear_user_email
  before insert or update on public.users
  for each row execute function public.clear_user_email();

-- ---------------------------------------------------------------------------
-- Permissions: what each role may do at all
-- ---------------------------------------------------------------------------

revoke all on public.countries, public.games, public.avatars,
  public.users, public.user_games, public.user_avatars
  from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant all on public.countries, public.games, public.avatars,
  public.users, public.user_games, public.user_avatars
  to service_role;

grant select on public.countries, public.games, public.avatars to anon, authenticated;
grant select on public.users, public.user_games, public.user_avatars to authenticated;

-- is_admin is left out on purpose: users must not be able to set it.
grant insert (id, email, tag, country_code, level, total_xp, total_coins, total_gems)
  on public.users to authenticated;
grant update (email, tag, country_code, level, total_xp, total_coins, total_gems,
  last_login_at, is_active)
  on public.users to authenticated;
grant insert, update on public.user_games, public.user_avatars to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security: which rows each role may touch
-- ---------------------------------------------------------------------------

alter table public.countries enable row level security;
alter table public.games enable row level security;
alter table public.avatars enable row level security;
alter table public.users enable row level security;
alter table public.user_games enable row level security;
alter table public.user_avatars enable row level security;

create policy "Anyone can read countries" on public.countries
  for select to anon, authenticated using (true);
create policy "Anyone can read games" on public.games
  for select to anon, authenticated using (true);
create policy "Anyone can read avatars" on public.avatars
  for select to anon, authenticated using (true);

create policy "Signed-in users can read profiles" on public.users
  for select to authenticated using (true);
create policy "Users can create their own profile" on public.users
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users can update their own profile" on public.users
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Signed-in users can read game lists" on public.user_games
  for select to authenticated using (true);
create policy "Users can add their own games" on public.user_games
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update their own games" on public.user_games
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Signed-in users can read chosen avatars" on public.user_avatars
  for select to authenticated using (true);
create policy "Users can add their own avatars" on public.user_avatars
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update their own avatars" on public.user_avatars
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Storage: public bucket for the avatar images
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('mmo-track', 'mmo-track', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Seed data
-- ---------------------------------------------------------------------------

insert into public.countries (countrycode, countryname) values
  ('AF', 'Afghanistan'),
  ('AL', 'Albania'),
  ('DZ', 'Algeria'),
  ('AR', 'Argentina'),
  ('AU', 'Australia'),
  ('AT', 'Austria'),
  ('BE', 'Belgium'),
  ('BR', 'Brazil'),
  ('CA', 'Canada'),
  ('CN', 'China'),
  ('CO', 'Colombia'),
  ('HR', 'Croatia'),
  ('CZ', 'Czech Republic'),
  ('DK', 'Denmark'),
  ('EG', 'Egypt'),
  ('FI', 'Finland'),
  ('FR', 'France'),
  ('DE', 'Germany'),
  ('GR', 'Greece'),
  ('HU', 'Hungary'),
  ('IN', 'India'),
  ('ID', 'Indonesia'),
  ('IE', 'Ireland'),
  ('IL', 'Israel'),
  ('IT', 'Italy'),
  ('JP', 'Japan'),
  ('KR', 'South Korea'),
  ('MX', 'Mexico'),
  ('NL', 'Netherlands'),
  ('NZ', 'New Zealand'),
  ('NG', 'Nigeria'),
  ('NO', 'Norway'),
  ('PK', 'Pakistan'),
  ('PE', 'Peru'),
  ('PL', 'Poland'),
  ('PT', 'Portugal'),
  ('RO', 'Romania'),
  ('RU', 'Russia'),
  ('SA', 'Saudi Arabia'),
  ('RS', 'Serbia'),
  ('SG', 'Singapore'),
  ('ZA', 'South Africa'),
  ('ES', 'Spain'),
  ('SE', 'Sweden'),
  ('CH', 'Switzerland'),
  ('TH', 'Thailand'),
  ('TR', 'Turkey'),
  ('UA', 'Ukraine'),
  ('AE', 'United Arab Emirates'),
  ('GB', 'United Kingdom'),
  ('US', 'United States'),
  ('VN', 'Vietnam');

insert into public.avatars (url, is_premium, coin_price)
select
  current_setting('mmotrack.supabase_url')
    || '/storage/v1/object/public/mmo-track/' || v.file,
  v.is_premium,
  v.coin_price
from (
  values
    ('free_ava1.jpg', false, 0),
    ('free_ava2.jpg', false, 0),
    ('free_ava4.jpg', false, 0),
    ('free_ava5.jpg', false, 0),
    ('free_ava6.jpg', false, 0),
    ('free_ava7.jpg', false, 0),
    ('girl_07.jpg', true, 50),
    ('guy_04.jpg', true, 50),
    ('girl_08.jpg', true, 75),
    ('guy_03.jpg', true, 75),
    ('girl_06.jpg', true, 100),
    ('guy_01.jpg', true, 100),
    ('guy_02.jpg', true, 100),
    ('girl_04.jpg', true, 125),
    ('girl_05.jpg', true, 125),
    ('guy_05.jpg', true, 125),
    ('guy_06.jpg', true, 125),
    ('girl_01.jpg', true, 150),
    ('girl_02.jpg', true, 150),
    ('girl_03.jpg', true, 150),
    ('guy_07.jpg', true, 150),
    ('guy_08.jpg', true, 150)
) as v (file, is_premium, coin_price);

insert into public.games (name, thumbnail, release_year, category, level_max, summary) values
  ('Aion', 'https://mmorpg.blog/wp-content/uploads/2024/08/aion-classic-dominance-update-600x400.jpg', null, null, null, 'Aion: Soaring Through the Skies of Atreia Aion is a visually stunning fantasy MMORPG developed by NCSoft and released in 2008. Set in the...'),
  ('Albion Online', 'https://mmorpg.blog/wp-content/uploads/2024/09/albion_banner-600x400.jpg', 2017, 'Sandbox', 9999, 'Albion: the perfect union between MMORPG and Sandbox In recent years, few MMORPGs have emerged with such an interesting proposition as *Albion*....'),
  ('Anarchy Online', 'https://mmorpg.blog/wp-content/uploads/2025/07/Anarchy-Online-600x353.jpg', null, null, null, 'Anarchy Online: A Sci-Fi MMORPG Pioneer Anarchy Online is a pioneering science fiction MMORPG developed by Funcom and released in 2001. Set in...'),
  ('Black Desert Online', 'https://mmorpg.blog/wp-content/uploads/2024/07/black_desert-600x400.jpg', null, null, 9999, 'Talking about Black Desert Online now in 2024 might seem like beating a dead horse. After all, Pearl Abyss’s MMORPG has been around for...'),
  ('DC Universe Online', 'https://mmorpg.blog/wp-content/uploads/2025/05/dc-universe-online-600x400.jpg', null, null, null, 'DC Universe Online: Become a Hero or Villain DC Universe Online (DCUO) is a free-to-play massively multiplayer online role-playing game...'),
  ('Dark Age of Camelot (DAoC)', 'https://mmorpg.blog/wp-content/uploads/2025/07/images.jpeg', null, null, null, 'Dark Age of Camelot: The Realm vs. Realm Masterpiece Dark Age of Camelot (DAoC) is a classic fantasy MMORPG developed by Mythic Entertainment...'),
  ('Diablo IV', 'https://mmorpg.blog/wp-content/uploads/2025/03/diablo-4-big-fella-696x229-600x229.jpg', null, null, 100, 'As soon as Blizzard released Diablo IV in June 2023, fans of the franchise were ecstatic. After all, the series hadn’t had a sequel in 11...'),
  ('EVE Online', 'https://mmorpg.blog/wp-content/uploads/2025/07/eve-600x400.jpg', null, null, null, 'EVE Online: Is the Infamous Space MMO for You, the Casual Player? Greetings, space cadets and aspiring pilots! You’ve probably heard...'),
  ('Final Fantasy XIV', 'https://mmorpg.blog/wp-content/uploads/2024/07/final-fantasy-xiv-600x400.webp', 2013, 'MMORPG', 100, 'Final Fantasy XIV: A Lesson in How to Create a Respectable MMORPG Ah, the time has finally come to talk about Final Fantasy XIV! Not only is it...'),
  ('FlyFF', 'https://mmorpg.blog/wp-content/uploads/2025/07/FlyFF.jpeg', null, null, null, 'Fly For Fun (FlyFF): Soaring Through Madrigal Fly For Fun (FlyFF) is a vibrant and colorful free-to-play fantasy MMORPG developed by AeonSoft...'),
  ('Guild Wars 2', 'https://mmorpg.blog/wp-content/uploads/2025/07/og-img.f6214476-600x400.jpg', null, null, null, 'Guild Wars 2: A Dynamic World of Tyria Guild Wars 2 is a critically acclaimed massively multiplayer online role-playing game (MMORPG) developed...'),
  ('Lineage II', 'https://mmorpg.blog/wp-content/uploads/2025/07/Lineage-II-600x400.jpg', null, null, null, 'Lineage: Asia’s PvP Powerhouses Lineage, developed by NCSoft, is a pioneering fantasy MMORPG first released in South Korea in 1998....'),
  ('Lost Ark', 'https://mmorpg.blog/wp-content/uploads/2025/02/lostark-600x400.jpg', 2019, 'MMOARPG', 60, 'The Launch and Popularity of Lost Ark: An Interesting Case The release and rise in popularity of Lost Ark is, at the very least, intriguing....'),
  ('MIR4', 'https://mmorpg.blog/wp-content/uploads/2025/07/Mir4-android-ios-mmorpg-game-2-600x400.jpg', null, null, 200, 'MIR4: Dive into an Epic Asian Fantasy MMORPG on PC & Mobile! Hey, fellow adventurers! Are you looking for a new world to explore, packed...'),
  ('Mabinogi', 'https://mmorpg.blog/wp-content/uploads/2025/07/Mabinogi.jpeg', null, null, null, 'Mabinogi: Life in the World of Erinn Mabinogi is a truly unique fantasy MMORPG developed by devCAT and published by Nexon. Released in 2004, it...'),
  ('MapleStory', 'https://mmorpg.blog/wp-content/uploads/2025/05/maplestory-20th-anniversary-600x400.jpg', null, null, 300, 'When it launched in 2003, developed by Nexon, it didn’t take long for MapleStory to win over players from around the world. After all, it...'),
  ('Mu Online', 'https://mmorpg.blog/wp-content/uploads/2024/08/muonline-600x400.jpg', null, null, 1500, 'Gamers who entered the world of MMORPGs in the early 21st century have surely come across Mu Online. This game was released in 2001 by the South...'),
  ('Neverwinter 2024', 'https://mmorpg.blog/wp-content/uploads/2024/07/neverwinter-gameplay-600x400.webp', null, null, 80, 'Neverwinter: a rich experience for Dungeon & Dragons fans Games set in the D&D universe always risk becoming mere parodies of...'),
  ('New World', 'https://mmorpg.blog/wp-content/uploads/2024/12/new-world-aeternum-key-art-600x238.jpg', null, null, 70, 'At First Glance, New World Doesn’t Seem Different from Other MMORPGs. But It Is. At first glance, New World doesn’t seem different from so...'),
  ('Perfect World International', 'https://mmorpg.blog/wp-content/uploads/2025/07/Perfect-World-International-600x400.jpg', null, null, null, 'Perfect World International: A Realm of Myth and Conflict Perfect World International (PWI) is a free-to-play fantasy MMORPG developed by...'),
  ('Phantasy Star Online 2: New Genesis', 'https://mmorpg.blog/wp-content/uploads/2025/07/Phantasy-Star-Online-2-600x400.png', null, null, null, 'Phantasy Star Online 2 & New Genesis: Sci-Fi Action RPG Phantasy Star Online 2 (PSO2) is a free-to-play online action RPG developed and...'),
  ('Ragnarok Online', 'https://mmorpg.blog/wp-content/uploads/2024/09/ragnarok-online-600x400.webp', null, null, 200, 'Ragnarok Online: an Absolute Classic and Still Super Popular Depending on your age or level of nostalgia, Ragnarok Online has likely played a...'),
  ('Rift', 'https://mmorpg.blog/wp-content/uploads/2025/07/Rift-600x400.webp', null, null, null, 'Rift: When Worlds Collide Rift is a fantasy MMORPG developed by Trion Worlds and released in 2011. The game is primarily known for its...'),
  ('Runescape', 'https://mmorpg.blog/wp-content/uploads/2024/09/Runescape-3-600x400.avif', null, null, 120, 'RuneScape: a metamorfose ambulante mais querida dos MMORPGs Para os jogadores mais experientes de MMORPGs, RuneScape é um nome super conhecido....'),
  ('Secret World Legends', 'https://mmorpg.blog/wp-content/uploads/2025/07/Secret-World-Legends.jpeg', null, null, null, 'Secret World Legends: Unraveling Modern Mysteries Secret World Legends is a free-to-play action-MMORPG developed by Funcom, re-launched in 2017...'),
  ('Star Citizen', 'https://mmorpg.blog/wp-content/uploads/2024/12/star-citizen-4-0-preview-600x400.jpg', null, null, 9999, 'Depending on how long you’ve been following the world of MMORPGs, you probably remember the announcement of Star Citizen. Launched in 2012 by...'),
  ('Star Trek Online', 'https://mmorpg.blog/wp-content/uploads/2025/02/star-trek-online-s33-600x238.jpg', null, null, 70, 'If you’re a fan of this sci-fi classic, you’ve probably played or at least heard of Star Trek Online. Launched in 2010 by Cryptic Studios in...'),
  ('Star Wars The Old Republic', 'https://mmorpg.blog/wp-content/uploads/2024/12/swtor_game-600x400.jpg', null, null, 100, 'Star Wars The Old Republic: uma jornada épica pela galáxia Ah, a eterna luta entre Jedis e Siths. Em Star Wars The Old Republic temos uma...'),
  ('The Elder Scrolls', 'https://mmorpg.blog/wp-content/uploads/2024/07/elder_wall-600x400.jpg', null, null, 70, 'The Elder Scrolls Online: The Perfect Prequel to Skyrim Today we are going to talk about a little gem in the world of MMORPGs: The Elder Scrolls...'),
  ('The Lord of The Rings Online', 'https://mmorpg.blog/wp-content/uploads/2024/12/lotronline-600x400.jpg', null, null, 150, 'The Lord of the Rings Online: um belo passeio pela Terra Média Vamos começar esse texto com uma declaração polêmica. Poucos games foram...'),
  ('Throne and Liberty', 'https://mmorpg.blog/wp-content/uploads/2024/06/throne-and-liberty-game-600x238.jpg', null, null, 9999, 'Throne and Liberty: A New MMORPG with Big Ambitions Released in October this year, Throne and Liberty is one of the most ambitious MMORPGs...'),
  ('Tibia', 'https://mmorpg.blog/wp-content/uploads/2024/09/tibia_banner-600x400.jpg', null, null, 9999, 'Tibia: a journey through time in the form of an MMORPG Unless you’ve never had any contact with the world of MMORPGs, you’re certainly...'),
  ('Ultima Online', 'https://mmorpg.blog/wp-content/uploads/2025/07/Ultima-Online-gameplay-584x400.jpeg', null, null, null, 'Ultima Online: The Original Sandbox MMORPG Ultima Online (UO) is a groundbreaking fantasy MMORPG developed by Origin Systems and released in...'),
  ('World of Warcraft', 'https://mmorpg.blog/wp-content/uploads/2024/09/wow-600x400.avif', 2004, 'MMORPG', 80, 'World of Warcraft: The Secret Behind Its Decades of Success It’s hard to believe that World of Warcraft is approaching its 20th...');

commit;
