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
