begin;

create table if not exists public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.faculties (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id) on delete cascade,
  name text not null,
  code text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (university_id, name)
);

create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text,
  sort_order smallint not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name)
);

alter table public.departments
  add column if not exists faculty_id uuid references public.faculties(id) on delete set null,
  add column if not exists is_active boolean not null default true;

alter table public.courses
  add column if not exists university_id uuid references public.universities(id) on delete set null,
  add column if not exists faculty_id uuid references public.faculties(id) on delete set null,
  add column if not exists semester_id uuid references public.semesters(id) on delete set null,
  add column if not exists academic_level_id uuid references public.academic_levels(id) on delete set null;

alter table public.profiles
  add column if not exists university_id uuid references public.universities(id) on delete set null,
  add column if not exists faculty_id uuid references public.faculties(id) on delete set null,
  add column if not exists semester_id uuid references public.semesters(id) on delete set null;

insert into public.universities (name, code)
values ('Delta State University', 'DELSU')
on conflict (code) do update set name = excluded.name, is_active = true;

insert into public.academic_levels (name, sort_order)
values ('100L', 100), ('200L', 200), ('300L', 300), ('400L', 400), ('500L', 500)
on conflict (name) do nothing;

insert into public.semesters (name, code, sort_order)
values ('First Semester', '1', 1), ('Second Semester', '2', 2)
on conflict (name) do update set code = excluded.code, sort_order = excluded.sort_order, is_active = true;

with delsu as (
  select id from public.universities where code = 'DELSU' limit 1
)
insert into public.faculties (university_id, name, code)
select delsu.id, faculty.name, faculty.code
from delsu
cross join (
  values
    ('Science', 'SCI'),
    ('Engineering', 'ENG'),
    ('Arts', 'ART'),
    ('Management Sciences', 'MGT'),
    ('Social Sciences', 'SOC'),
    ('Education', 'EDU'),
    ('Basic Medical Sciences', 'BMS'),
    ('Law', 'LAW')
) as faculty(name, code)
on conflict (university_id, name) do update set code = excluded.code, is_active = true;

alter table public.universities enable row level security;
alter table public.faculties enable row level security;
alter table public.semesters enable row level security;

drop policy if exists universities_read on public.universities;
create policy universities_read on public.universities
for select to authenticated
using (is_active or public.is_admin());

drop policy if exists universities_admin_write on public.universities;
create policy universities_admin_write on public.universities
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists faculties_read on public.faculties;
create policy faculties_read on public.faculties
for select to authenticated
using (is_active or public.is_admin());

drop policy if exists faculties_admin_write on public.faculties;
create policy faculties_admin_write on public.faculties
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists semesters_read on public.semesters;
create policy semesters_read on public.semesters
for select to authenticated
using (is_active or public.is_admin());

drop policy if exists semesters_admin_write on public.semesters;
create policy semesters_admin_write on public.semesters
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create index if not exists courses_academic_hierarchy_idx
  on public.courses(university_id, faculty_id, academic_level_id, semester_id);
create index if not exists profiles_academic_hierarchy_idx
  on public.profiles(university_id, faculty_id, academic_level_id, semester_id);

commit;
