begin;

create table public.moments (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  caption text not null default '',
  location text not null default '',
  moment_date date not null,
  image_url text not null,
  category text not null check (category in ('encontros', 'viagens', 'cotidiano', 'marcos', 'cultura', 'cartas', 'jogos')),
  is_locked boolean not null default false,
  unlock_at timestamptz,
  created_at timestamptz not null default now(),
  constraint moments_unlock_consistency check (
    (is_locked = false and unlock_at is null)
    or (is_locked = true and unlock_at is not null)
  )
);
create index moments_date_idx on public.moments (moment_date desc, created_at desc);
create index moments_unlock_idx on public.moments (unlock_at) where is_locked = true;

create table public.moment_notes (
  id uuid primary key default gen_random_uuid(),
  moment_id uuid not null references public.moments(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 80),
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index moment_notes_moment_created_idx on public.moment_notes (moment_id, created_at asc);

alter table public.moments enable row level security;
alter table public.moment_notes enable row level security;
revoke all on public.moments, public.moment_notes from anon, authenticated;
grant all on public.moments, public.moment_notes to service_role;
create policy "service role manages moments" on public.moments for all to service_role using (true) with check (true);
create policy "service role manages moment notes" on public.moment_notes for all to service_role using (true) with check (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moments-photos', 'moments-photos', false, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = false, file_size_limit = 4194304, allowed_mime_types = excluded.allowed_mime_types;
create policy "service role manages moment photos" on storage.objects
  for all to service_role using (bucket_id = 'moments-photos') with check (bucket_id = 'moments-photos');

commit;
