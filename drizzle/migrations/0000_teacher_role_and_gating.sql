create type public.app_role as enum ('teacher');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null default 'teacher',
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

create policy "Users can read own role"
on public.user_roles for select
to authenticated
using (user_id = auth.uid());

create or replace function public.has_teacher_role(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = 'teacher'
  )
$$;

alter table public.student_works add column if not exists feedback text not null default '';

drop policy if exists "Anyone can edit works" on public.student_works;
drop policy if exists "Anyone can delete works" on public.student_works;

create policy "Only the teacher can edit works"
on public.student_works for update
to authenticated
using (public.has_teacher_role(auth.uid()))
with check (public.has_teacher_role(auth.uid()));

create policy "Only the teacher can delete works"
on public.student_works for delete
to authenticated
using (public.has_teacher_role(auth.uid()));

comment on column public.student_works.feedback IS 'Teacher-only correction note, editable only by users with the teacher role';