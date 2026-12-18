-- Circular Flow "highest multiplier" leaderboard.
--
-- Run this once in the Supabase project's SQL editor (Project -> SQL Editor -> New query).
-- One row per anonymous visitor (id = their anonymous auth user id), upserted in place as they
-- find better multipliers, so the table can never be flooded -- everyone can only ever overwrite
-- their own single row. See jonathanfhyatt.com/CLAUDE.md for the full design.
--
-- Before running this, enable Anonymous Sign-ins: Authentication -> Sign In / Providers ->
-- Anonymous Sign-ins, in this project's dashboard.

create table public.leaderboard (
  id uuid primary key,              -- the anonymous auth user's id (auth.uid())
  username text not null default 'Anonymous',
  multiplier double precision not null,
  policy_label text not null,       -- e.g. "Cook County, IL" or "Households earning under $25,000"
  policy_kind text not null,        -- 'county' | 'income' | 'education' | 'state'
  updated_at timestamptz not null default now()
);

alter table public.leaderboard enable row level security;

-- Everyone (including signed-out visitors, if any ever query without an anon session) can read
-- the whole leaderboard.
create policy "anyone can read the leaderboard" on public.leaderboard
  for select using (true);

-- A visitor can create only their own row (id must equal their own anonymous auth id) ...
create policy "a user can insert only their own row" on public.leaderboard
  for insert with check (id = auth.uid());

-- ... and can update only their own row, never anyone else's.
create policy "a user can update only their own row" on public.leaderboard
  for update using (id = auth.uid()) with check (id = auth.uid());
