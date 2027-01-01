-- Run once in the Supabase SQL Editor while signed in as a project owner.
alter table public.user_roles
  drop constraint if exists user_roles_role_check;

alter table public.user_roles
  add constraint user_roles_role_check
  check (role in (
    'musician',
    'producer',
    'organiser',
    'listener',
    'moderator',
    'state_coordinator',
    'admin',
    'superadmin'
  ));

insert into public.user_roles (user_id, role)
select id, 'superadmin'
from auth.users
where lower(email) = lower('collinsakojatech@gmail.com')
on conflict (user_id, role) do nothing;
