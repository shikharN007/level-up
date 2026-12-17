-- Level Up database. Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Privacy model: each person's plan, food, weight and health answers (user_data) are readable
-- only by that person. Crew mates can only see scores (XP, streak, level, session counts),
-- the crew feed, and high-fives.

create table if not exists public.crews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  code text not null unique,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Player' check (char_length(name) between 1 and 30),
  color text not null default '#ff6a1a' check (color ~ '^#[0-9a-fA-F]{6}$'),
  crew_id uuid references public.crews on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_data (
  user_id uuid not null references auth.users on delete cascade,
  key text not null check (char_length(key) <= 80),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

create table if not exists public.scores (
  user_id uuid primary key references auth.users on delete cascade,
  crew_id uuid references public.crews on delete set null,
  name text check (char_length(name) <= 30),
  color text,
  level int not null default 1,
  total_xp int not null default 0,
  week_start date,
  week_xp int not null default 0,
  streak int not null default 0,
  days_won int not null default 0,
  workouts_week int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  crew_id uuid not null references public.crews on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  name text check (char_length(name) <= 30),
  kind text check (char_length(kind) <= 20),
  text text check (char_length(text) <= 140),
  created_at timestamptz not null default now()
);
create index if not exists events_crew_time on public.events (crew_id, created_at desc);

create table if not exists public.cheers (
  event_id bigint not null references public.events on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key (event_id, user_id)
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null check (char_length(title) <= 60),
  time text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  days int[] not null default '{0,1,2,3,4,5,6}',
  tz text not null default 'Asia/Kolkata',
  enabled boolean not null default true,
  last_sent_on date
);
create index if not exists reminders_user on public.reminders (user_id);

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users on delete cascade,
  sub jsonb not null,
  created_at timestamptz not null default now()
);

-- Which crew am I in? (runs with elevated rights so policies can use it without recursion)
create or replace function public.my_crew() returns uuid
language sql stable security definer set search_path = public as $$
  select crew_id from public.profiles where id = auth.uid()
$$;

alter table public.crews enable row level security;
alter table public.profiles enable row level security;
alter table public.user_data enable row level security;
alter table public.scores enable row level security;
alter table public.events enable row level security;
alter table public.cheers enable row level security;
alter table public.reminders enable row level security;
alter table public.push_subs enable row level security;

-- crews: members can see their crew. Creating and joining only happens through the functions below.
drop policy if exists crews_read on public.crews;
create policy crews_read on public.crews for select to authenticated using (id = public.my_crew());

-- profiles: see yourself and your crew mates; you can't move yourself into a crew directly.
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or (crew_id is not null and crew_id = public.my_crew()));
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert to authenticated
  with check (id = auth.uid() and crew_id is null);
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and crew_id is not distinct from public.my_crew());

-- user_data: strictly private.
drop policy if exists user_data_own on public.user_data;
create policy user_data_own on public.user_data for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- scores: crew mates can read; you write only your own row, in your own crew.
drop policy if exists scores_read on public.scores;
create policy scores_read on public.scores for select to authenticated
  using (user_id = auth.uid() or (crew_id is not null and crew_id = public.my_crew()));
drop policy if exists scores_insert on public.scores;
create policy scores_insert on public.scores for insert to authenticated
  with check (user_id = auth.uid() and crew_id is not distinct from public.my_crew());
drop policy if exists scores_update on public.scores;
create policy scores_update on public.scores for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and crew_id is not distinct from public.my_crew());
drop policy if exists scores_delete on public.scores;
create policy scores_delete on public.scores for delete to authenticated using (user_id = auth.uid());

-- events (crew feed)
drop policy if exists events_read on public.events;
create policy events_read on public.events for select to authenticated using (crew_id = public.my_crew());
drop policy if exists events_insert on public.events;
create policy events_insert on public.events for insert to authenticated
  with check (user_id = auth.uid() and crew_id = public.my_crew());
drop policy if exists events_delete on public.events;
create policy events_delete on public.events for delete to authenticated using (user_id = auth.uid());

-- cheers (high-fives)
drop policy if exists cheers_read on public.cheers;
create policy cheers_read on public.cheers for select to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.crew_id = public.my_crew()));
drop policy if exists cheers_insert on public.cheers;
create policy cheers_insert on public.cheers for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.events e where e.id = event_id and e.crew_id = public.my_crew()));
drop policy if exists cheers_delete on public.cheers;
create policy cheers_delete on public.cheers for delete to authenticated using (user_id = auth.uid());

-- reminders and push subscriptions: private.
drop policy if exists reminders_own on public.reminders;
create policy reminders_own on public.reminders for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists push_own on public.push_subs;
create policy push_own on public.push_subs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Crew functions
create or replace function public.create_crew(p_name text) returns public.crews
language plpgsql security definer set search_path = public as $$
declare c public.crews; v_code text;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Give your crew a name'; end if;
  loop
    v_code := upper(substr(translate(md5(random()::text || clock_timestamp()::text), '01', 'XY'), 1, 6));
    exit when not exists (select 1 from public.crews where code = v_code);
  end loop;
  insert into public.crews (name, code, created_by) values (left(trim(p_name), 40), v_code, auth.uid()) returning * into c;
  insert into public.profiles (id) values (auth.uid()) on conflict (id) do nothing;
  update public.profiles set crew_id = c.id where id = auth.uid();
  update public.scores set crew_id = c.id where user_id = auth.uid();
  return c;
end $$;

create or replace function public.join_crew(p_code text) returns public.crews
language plpgsql security definer set search_path = public as $$
declare c public.crews;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  select * into c from public.crews where code = upper(trim(p_code));
  if not found then raise exception 'Invalid code'; end if;
  if (select count(*) from public.profiles where crew_id = c.id) >= 20 then raise exception 'This crew is full (20 people)'; end if;
  insert into public.profiles (id) values (auth.uid()) on conflict (id) do nothing;
  update public.profiles set crew_id = c.id where id = auth.uid();
  update public.scores set crew_id = c.id where user_id = auth.uid();
  return c;
end $$;

create or replace function public.leave_crew() returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set crew_id = null where id = auth.uid();
  update public.scores set crew_id = null where user_id = auth.uid();
end $$;

revoke all on function public.create_crew(text), public.join_crew(text), public.leave_crew(), public.my_crew() from public, anon;
grant execute on function public.create_crew(text), public.join_crew(text), public.leave_crew(), public.my_crew() to authenticated;

-- Live updates for the leaderboard and feed
do $$ begin
  begin alter publication supabase_realtime add table public.scores; exception when others then null; end;
  begin alter publication supabase_realtime add table public.events; exception when others then null; end;
end $$;

-- Let signed-in users reach the tables (row-level security above still decides which rows).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- Level Up v3: workout photo proof. Run once in Supabase → SQL Editor (safe to re-run).
alter table public.events add column if not exists photo text check (char_length(photo) <= 200);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('proof', 'proof', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Each person uploads only into their own folder: proof/<their user id>/...
drop policy if exists "proof insert own" on storage.objects;
create policy "proof insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'proof' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "proof update own" on storage.objects;
create policy "proof update own" on storage.objects for update to authenticated
  using (bucket_id = 'proof' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "proof delete own" on storage.objects;
create policy "proof delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'proof' and (storage.foldername(name))[1] = auth.uid()::text);
-- You and your crew mates can view photos; nobody else.
drop policy if exists "proof read crew" on storage.objects;
create policy "proof read crew" on storage.objects for select to authenticated
  using (bucket_id = 'proof' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (select 1 from public.profiles p
               where p.id::text = (storage.foldername(objects.name))[1]
                 and p.crew_id is not null and p.crew_id = public.my_crew())));
-- Level Up v5: crew chat + one-to-one messages. Run once in Supabase → SQL Editor (safe to re-run).
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  crew_id uuid not null references public.crews on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  recipient uuid references auth.users on delete cascade,   -- null = whole-crew chat
  name text check (char_length(name) <= 30),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists messages_crew_time on public.messages (crew_id, created_at desc);
alter table public.messages enable row level security;

-- Read: crew chat for crew members; private messages only for the two people in them.
drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select to authenticated
  using (crew_id = public.my_crew() and (recipient is null or sender = auth.uid() or recipient = auth.uid()));
-- Write: only as yourself, only in your crew, and private messages only to a crew mate.
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
  with check (sender = auth.uid() and crew_id = public.my_crew()
    and (recipient is null or exists (select 1 from public.profiles p where p.id = messages.recipient and p.crew_id = public.my_crew())));
drop policy if exists messages_delete on public.messages;
create policy messages_delete on public.messages for delete to authenticated using (sender = auth.uid());

grant select, insert, delete on public.messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;
do $$ begin begin alter publication supabase_realtime add table public.messages; exception when others then null; end; end $$;
