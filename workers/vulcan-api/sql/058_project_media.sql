-- Sessões temporárias e resultados do processador. Somente a API de serviço lê estas tabelas.
begin;

alter table public.vulcan_projects add column if not exists published_media uuid[] not null default '{}';

create table public.vulcan_project_media_jobs (
  id uuid primary key,
  project jsonb,
  files jsonb not null check (jsonb_typeof(files) = 'array' and jsonb_array_length(files) between 1 and 20),
  bytes bigint not null check (bytes between 1 and 500000000),
  status text not null default 'uploading' check (status in ('uploading','queued','processing','ready')),
  results jsonb,
  lease uuid,
  lease_until timestamptz,
  attempts int not null default 0,
  part_requests int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '2 hours')
);
create index vulcan_project_media_claim_idx on public.vulcan_project_media_jobs (status, created_at);
alter table public.vulcan_project_media_jobs enable row level security;
revoke all on public.vulcan_project_media_jobs from public, anon, authenticated;
grant all on public.vulcan_project_media_jobs to service_role;

-- Rolling byte budget is serialized independently of KV rate limiting. The reservation
-- counts even if abandoned; a client cannot bypass the budget by cancelling and retrying.
create function public.vulcan_reserve_project_media(p_id uuid, p_project jsonb, p_files jsonb, p_bytes bigint, p_daily_cap bigint)
returns boolean language plpgsql set search_path = pg_catalog, public as $$
begin
  perform pg_advisory_xact_lock(591805701);
  delete from public.vulcan_project_media_jobs where status = 'uploading' and expires_at <= now() and created_at <= now() - interval '24 hours';
  if (select coalesce(sum(bytes), 0) from public.vulcan_project_media_jobs where created_at > now() - interval '24 hours') + p_bytes > p_daily_cap then
    return false;
  end if;
  insert into public.vulcan_project_media_jobs(id, project, files, bytes) values (p_id, p_project, p_files, p_bytes);
  return true;
end;
$$;

-- Keep retries useful without allowing one upload token to generate unbounded R2 writes.
create function public.vulcan_consume_project_media_part(p_id uuid, p_limit int)
returns boolean language plpgsql set search_path = pg_catalog, public as $$
begin
  update public.vulcan_project_media_jobs set part_requests = part_requests + 1
    where id = p_id and status = 'uploading' and expires_at > now() and part_requests < p_limit;
  return found;
end;
$$;

-- Publishes nothing: atomically opens the admin queue and makes the job available.
create function public.vulcan_finish_project_media(p_id uuid)
returns boolean language plpgsql set search_path = pg_catalog, public as $$
declare j public.vulcan_project_media_jobs;
begin
  select * into j from public.vulcan_project_media_jobs where id = p_id for update;
  if not found then return false; end if;
  if j.status <> 'uploading' then return true; end if;
  if j.expires_at <= now() then return false; end if;
  insert into public.vulcan_projects select (jsonb_populate_record(null::public.vulcan_projects,
    j.project || jsonb_build_object('created_at', now(), 'updated_at', now(), 'published_media', '[]'::jsonb))).*;
  update public.vulcan_project_media_jobs set status = 'queued', project = null where id = p_id;
  return true;
end;
$$;

-- A lease fences concurrent or interrupted processors. A crashed job gets up to three attempts.
create function public.vulcan_claim_project_media()
returns setof public.vulcan_project_media_jobs language plpgsql set search_path = pg_catalog, public as $$
begin
  update public.vulcan_project_media_jobs j set status = 'ready', lease = null, lease_until = null,
    results = (select jsonb_agg(jsonb_build_object('id', f->>'id', 'error', 'processing_failed')) from jsonb_array_elements(j.files) f)
    where j.status = 'processing' and j.lease_until <= now() and j.attempts >= 3;
  return query with pick as (
    select j.id from public.vulcan_project_media_jobs j join public.vulcan_projects p on p.id = j.id
      where p.status = 'pending' and (j.status = 'queued' or (j.status = 'processing' and j.lease_until <= now()))
      order by j.created_at for update of j skip locked limit 1
  ) update public.vulcan_project_media_jobs j set status = 'processing', attempts = j.attempts + 1,
      lease = gen_random_uuid(), lease_until = now() + interval '75 minutes'
    from pick where j.id = pick.id returning j.*;
end;
$$;

revoke execute on function public.vulcan_reserve_project_media(uuid,jsonb,jsonb,bigint,bigint),
  public.vulcan_consume_project_media_part(uuid,int), public.vulcan_finish_project_media(uuid), public.vulcan_claim_project_media() from public, anon, authenticated;
grant execute on function public.vulcan_reserve_project_media(uuid,jsonb,jsonb,bigint,bigint),
  public.vulcan_consume_project_media_part(uuid,int), public.vulcan_finish_project_media(uuid), public.vulcan_claim_project_media() to service_role;
commit;
