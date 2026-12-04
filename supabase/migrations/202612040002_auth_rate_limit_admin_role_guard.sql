begin;

create table public.site_auth_rate_limits (
  ip_digest text primary key check (ip_digest ~ '^[0-9a-f]{64}$'),
  attempt_count integer not null check (attempt_count > 0),
  window_started_at timestamptz not null default now()
);
alter table public.site_auth_rate_limits enable row level security;
revoke all on public.site_auth_rate_limits from public, anon, authenticated;
grant all on public.site_auth_rate_limits to service_role;
create policy "service role manages auth limits" on public.site_auth_rate_limits for all to service_role using (true) with check (true);

create or replace function public.allow_site_auth_attempt(p_ip_digest text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if p_ip_digest !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  delete from public.site_auth_rate_limits
  where window_started_at < now() - interval '1 day';

  insert into public.site_auth_rate_limits (ip_digest, attempt_count, window_started_at)
  values (p_ip_digest, 1, now())
  on conflict (ip_digest) do update
  set attempt_count = case
        when public.site_auth_rate_limits.window_started_at < now() - interval '15 minutes' then 1
        else public.site_auth_rate_limits.attempt_count + 1
      end,
      window_started_at = case
        when public.site_auth_rate_limits.window_started_at < now() - interval '15 minutes' then now()
        else public.site_auth_rate_limits.window_started_at
      end
  returning attempt_count into v_count;

  return v_count <= 10;
end;
$$;
revoke all on function public.allow_site_auth_attempt(text) from public, anon, authenticated;
grant execute on function public.allow_site_auth_attempt(text) to service_role;

create or replace function public.set_profile_role(p_actor_id uuid, p_target_id uuid, p_role text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target_email text;
  v_current_role text;
  v_admin_count integer;
begin
  if p_role not in ('admin', 'viewer') then
    raise exception 'Invalid role' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.profiles
    where id = p_actor_id and role = 'admin'
  ) then
    raise exception 'Admin permission required' using errcode = '42501';
  end if;

  perform p.id from public.profiles as p where p.role = 'admin' order by p.id for update;
  select p.email, p.role into v_target_email, v_current_role
  from public.profiles as p where p.id = p_target_id for update;
  if not found then
    return false;
  end if;
  if v_target_email = 'zuadoamil45@gmail.com' and p_role <> 'admin' then
    raise exception 'Primary admin cannot be demoted' using errcode = '42501';
  end if;
  if v_current_role = 'admin' and p_role = 'viewer' then
    select count(*) into v_admin_count from public.profiles where role = 'admin';
    if v_admin_count <= 1 then
      raise exception 'At least one admin is required' using errcode = '42501';
    end if;
  end if;

  update public.profiles set role = p_role, updated_at = now() where id = p_target_id;
  return true;
end;
$$;
revoke all on function public.set_profile_role(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.set_profile_role(uuid, uuid, text) to service_role;

commit;
