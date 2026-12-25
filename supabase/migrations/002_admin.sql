begin;
alter table public.registrations add column if not exists runner_id uuid references public.runners(id);
create unique index if not exists one_result_per_runner_event on public.run_results(runner_id,event_id);

create or replace function public.assign_run_time(
 registration_id uuid, seconds integer, public_consent boolean
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
 reg public.registrations%rowtype;
 ev public.run_events%rowtype;
 rid uuid;
 result_id uuid;
begin
 if seconds is null or seconds <= 0 or seconds > 604800 then
  raise exception 'Invalid finish time';
 end if;
 if public_consent is distinct from true then
  raise exception 'Public result consent required';
 end if;
 select * into reg from public.registrations where id = registration_id for update;
 if not found then raise exception 'Registration not found'; end if;
 select * into ev from public.run_events where id = reg.event_id;
 rid := reg.runner_id;
 if rid is null then
  rid := gen_random_uuid();
  insert into public.runners(id,name,slug,public_profile)
   values(rid,reg.full_name,'runner-' || rid::text,true);
  update public.registrations set runner_id = rid where id = reg.id;
 else
  update public.runners set public_profile = true where id = rid;
 end if;
 insert into public.run_results(runner_id,event_id,distance_meters,finish_time_seconds,result_date,publication_status)
 values(rid,ev.id,ev.distance_meters,seconds,ev.event_date,'published')
 on conflict (runner_id,event_id) do update set
 finish_time_seconds=excluded.finish_time_seconds,
 distance_meters=excluded.distance_meters,result_date=excluded.result_date,
 publication_status='published'
 returning id into result_id;
 return result_id;
end;
$$;
revoke all on function public.assign_run_time(uuid,integer,boolean) from public,anon,authenticated;
grant execute on function public.assign_run_time(uuid,integer,boolean) to service_role;
notify pgrst, 'reload schema';
commit;
