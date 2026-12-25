begin;
create or replace function public.club_member_count()
returns bigint language sql stable security definer set search_path = '' as $$
 select count(*) from public.runners;
$$;
revoke all on function public.club_member_count() from public;
grant execute on function public.club_member_count() to anon, authenticated, service_role;
create or replace function public.club_distance_meters()
returns numeric language sql stable security definer set search_path = '' as $$
 select coalesce(sum(distance_meters),0) from public.run_results where publication_status = 'published';
$$;
revoke all on function public.club_distance_meters() from public;
grant execute on function public.club_distance_meters() to anon, authenticated, service_role;
notify pgrst, 'reload schema';
commit;

