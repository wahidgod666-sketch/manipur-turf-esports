-- ===========================================================================
-- Manipur Turf & Esports — Supabase schema (V1)
-- Aligned to the project's canonical table definitions.
-- Arenas: turf, mlbb, bgmi | Towns: Kumbi, Moirang, Bishnupur, Imphal
-- ===========================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. TOURNAMENTS (Turf Football, MLBB, BGMI)
-- ---------------------------------------------------------------------------
create table tournaments (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  arena text not null check (arena in ('turf', 'mlbb', 'bgmi')),
  town text default 'Kumbi',
  entry_fee integer not null default 100,
  max_teams integer not null default 16,
  prize_pct integer not null default 75,
  organizer_pct integer not null default 15,
  platform_pct integer not null default 10,
  sponsor_name text,
  sponsor_bonus integer default 0,
  room_id text,
  room_pass text,
  upi_id text,
  status text default 'open' check (status in ('open', 'live', 'completed')),
  start_date timestamptz,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 2. TEAMS (Captain-only registration)
-- ---------------------------------------------------------------------------
create table teams (
  id uuid default gen_random_uuid() primary key,
  tournament_id uuid references tournaments(id) on delete cascade,
  name text not null,
  town text default 'Kumbi',
  captain_name text not null,
  captain_phone text not null,
  roster text,
  payment_proof_url text,
  payment_status text default 'pending' check (payment_status in ('pending', 'verified', 'rejected')),
  bgmi_points integer default 0,
  bgmi_finishes integer default 0,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 3. MATCHES (For MLBB & Turf brackets)
-- ---------------------------------------------------------------------------
create table matches (
  id uuid default gen_random_uuid() primary key,
  tournament_id uuid references tournaments(id) on delete cascade,
  round integer not null,
  match_number integer not null,
  team_a_id uuid references teams(id) on delete set null,
  team_b_id uuid references teams(id) on delete set null,
  winner_id uuid references teams(id) on delete set null,
  score_a integer default 0,
  score_b integer default 0,
  proof_url text,
  scheduled_at timestamptz,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 4. TURFS (Local ground directory)
-- ---------------------------------------------------------------------------
create table turfs (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  town text not null,
  address text,
  rate_per_hour integer not null,
  whatsapp_phone text not null,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 5. SCRIM / "NEED 1 PLAYER" BOARD
-- ---------------------------------------------------------------------------
create table scrim_posts (
  id uuid default gen_random_uuid() primary key,
  arena text not null check (arena in ('turf', 'mlbb', 'bgmi')),
  town text default 'Kumbi',
  post_type text not null check (post_type in ('need_player', 'need_opponent')),
  message text not null,
  contact_phone text not null,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- 6. PROFILES (linked to auth.users)
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  role text not null check (role in ('player', 'captain', 'organizer')),
  phone text,
  town text default 'Kumbi',
  primary_game text check (primary_game in ('turf', 'mlbb', 'bgmi', 'any')),
  upi_id text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

-- Public read so any visitor can see a player/organizer's public profile
create policy "Public read access" on profiles for select using (true);

-- Users can insert their own profile on sign up
create policy "Users can insert own profile" on profiles for insert
  with check (auth.uid() = id);

-- Users can update their own profile
create policy "Users can update own profile" on profiles for update
  using (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- 7. TEAM MEMBERS (roster builder)
-- ---------------------------------------------------------------------------
create table if not exists team_members (
  id uuid default gen_random_uuid() primary key,
  team_id uuid references teams(id) on delete cascade not null,
  sport text not null check (sport in ('mlbb', 'bgmi', 'football')),
  ign text not null,
  game_id text,
  server text,
  character_id text,
  phone text,
  position text,
  is_substitute boolean default false,
  order_index integer default 0,
  created_at timestamptz default now()
);

alter table team_members enable row level security;

create policy if not exists "Public read access" on team_members for select using (true);
create policy if not exists "Public can create team members" on team_members for insert with check (true);

create index if not exists idx_team_members_team on team_members(team_id);
create index if not exists idx_team_members_sport on team_members(sport);

-- ---------------------------------------------------------------------------
-- 8. SPONSORS
-- ---------------------------------------------------------------------------
create table sponsors (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  arena text check (arena in ('turf', 'mlbb', 'bgmi', 'all')),
  banner_text text not null,
  whatsapp_link text,
  active boolean default true,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table tournaments enable row level security;
alter table teams enable row level security;
alter table matches enable row level security;
alter table turfs enable row level security;
alter table scrim_posts enable row level security;
alter table sponsors enable row level security;

-- Public read access for browsing
create policy "Public read access" on tournaments for select using (true);
create policy "Public read access" on teams for select using (true);
create policy "Public read access" on matches for select using (true);
create policy "Public read access" on turfs for select using (true);
create policy "Public read access" on scrim_posts for select using (true);
create policy "Public read access" on sponsors for select using (true);

-- Captain / public write access (V1: no auth yet — open inserts)
create policy "Public can create teams" on teams for insert with check (true);
create policy "Public can create scrim posts" on scrim_posts for insert with check (true);

-- Indexes
create index idx_tournaments_arena_town on tournaments(arena, town);
create index idx_tournaments_status on tournaments(status);
create index idx_teams_tournament on teams(tournament_id);
create index idx_matches_tournament on matches(tournament_id);
create index idx_scrim_posts_arena_town on scrim_posts(arena, town);
create index idx_sponsors_arena on sponsors(arena, active);
create index idx_turfs_town on turfs(town);

-- ---------------------------------------------------------------------------
-- 7. TURF BOOKINGS
-- ---------------------------------------------------------------------------
create table turf_bookings (
  id uuid default gen_random_uuid() primary key,
  turf_id uuid references turfs(id) on delete cascade,
  user_name text not null,
  user_phone text not null,
  slot text not null,
  upi_reference text,
  screenshot_url text,
  status text default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz default now()
);

alter table turf_bookings enable row level security;
create policy "Public read access" on turf_bookings for select using (true);
create policy "Public can create bookings" on turf_bookings for insert with check (true);
create index idx_turf_bookings_turf on turf_bookings(turf_id);
