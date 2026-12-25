begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('mokchya-event-images','mokchya-event-images',true,5242880,array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
-- Uploads are performed by the authenticated admin server endpoint.
commit;
alter table public.run_events alter column distance_meters type numeric(10,2);
