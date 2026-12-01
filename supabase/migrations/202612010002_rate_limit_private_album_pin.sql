begin;

create table public.album_pin_attempts (
  ip_digest text primary key check (length(ip_digest) = 64),
  attempt_count integer not null check (attempt_count > 0),
  window_started_at timestamptz not null
);
alter table public.album_pin_attempts enable row level security;
revoke all on public.album_pin_attempts from anon, authenticated;
grant all on public.album_pin_attempts to service_role;

create or replace function public.allow_album_pin_attempt(p_ip_digest text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_ip_digest !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  insert into public.album_pin_attempts as attempts (ip_digest, attempt_count, window_started_at)
  values (p_ip_digest, 1, now())
  on conflict (ip_digest) do update
    set attempt_count = case
      when attempts.window_started_at < now() - interval '15 minutes' then 1
      else attempts.attempt_count + 1
    end,
    window_started_at = case
      when attempts.window_started_at < now() - interval '15 minutes' then now()
      else attempts.window_started_at
    end
  returning attempt_count into current_count;

  return current_count <= 8;
end;
$$;
revoke all on function public.allow_album_pin_attempt(text) from public, anon, authenticated;
grant execute on function public.allow_album_pin_attempt(text) to service_role;
create policy "service role manages album pin attempts" on public.album_pin_attempts
  for all to service_role using (true) with check (true);

commit;
