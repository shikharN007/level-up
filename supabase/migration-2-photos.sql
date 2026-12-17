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
