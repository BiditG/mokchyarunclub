begin;
alter table public.runners add column if not exists division text
 check (division in ('female','male'));
-- Leave unset until the runner chooses a division.
notify pgrst, 'reload schema';
commit;
