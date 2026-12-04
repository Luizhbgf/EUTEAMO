begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role text not null default 'viewer' check (role in ('admin', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_email_lower_idx on public.profiles (lower(email));

create or replace function public.handle_new_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    case when lower(coalesce(new.email, '')) = 'zuadoamil45@gmail.com' then 'admin' else 'viewer' end
  )
  on conflict (id) do update
  set email = excluded.email,
      display_name = case when public.profiles.display_name = '' then excluded.display_name else public.profiles.display_name end,
      role = case when excluded.email = 'zuadoamil45@gmail.com' then 'admin' else public.profiles.role end,
      updated_at = now();
  return new;
end;
$$;
revoke all on function public.handle_new_profile() from public, anon, authenticated;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_profile();

insert into public.profiles (id, email, display_name, role)
select
  u.id,
  lower(u.email),
  coalesce(u.raw_user_meta_data ->> 'display_name', ''),
  case when lower(coalesce(u.email, '')) = 'zuadoamil45@gmail.com' then 'admin' else 'viewer' end
from auth.users u
where u.email is not null
on conflict (id) do update
set email = excluded.email,
    display_name = case when public.profiles.display_name = '' then excluded.display_name else public.profiles.display_name end,
    role = case when excluded.email = 'zuadoamil45@gmail.com' then 'admin' else public.profiles.role end,
    updated_at = now();

create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  proposal_title text not null default 'Évelyn, quer namorar comigo?',
  proposal_intro text not null default 'A gente se conheceu em fevereiro de 2025. Quero continuar construindo essa história ao seu lado.',
  proposal_detail text not null default 'Cada lembrança me lembra o quanto eu quero viver muitos outros capítulos com você.',
  yes_label text not null default 'Sim, eu quero',
  no_label text not null default 'Quero pensar com carinho',
  yes_message text not null default 'Eu sabia que cada lembrança estava levando a esse sim.',
  later_message text not null default 'Tudo bem. O que sinto por você merece espaço e tempo.',
  since_month text not null default '2025-02' check (since_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  spotify_playlist_url text not null default 'https://open.spotify.com/playlist/37i9dQZF1EJIGBDUq7j8NZ',
  hero_image_path text,
  signature text not null default 'Com amor, Luiz',
  updated_at timestamptz not null default now()
);

create table public.love_letters (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  body text not null check (char_length(body) between 1 and 12000),
  image_path text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index love_letters_order_idx on public.love_letters (display_order, created_at);

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.love_letters enable row level security;
revoke all on public.profiles, public.site_settings, public.love_letters from public, anon, authenticated;
grant all on public.profiles, public.site_settings, public.love_letters to service_role;
create policy "service role manages profiles" on public.profiles for all to service_role using (true) with check (true);
create policy "service role manages site settings" on public.site_settings for all to service_role using (true) with check (true);
create policy "service role manages love letters" on public.love_letters for all to service_role using (true) with check (true);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

commit;
