-- Spec 0002 (Quiet index), build step 1. Additive except one revoked policy.
-- Public history becomes practice areas; employer rows go admin only so no
-- public surface can reveal concurrent roles.

-- 1. practice_areas
create table if not exists public.practice_areas (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  summary text not null check (char_length(summary) between 1 and 280),
  start_year integer not null check (start_year between 1990 and 2100),
  end_year integer check (end_year is null or end_year >= start_year),
  tools text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- At most one "now" row.
create unique index if not exists practice_areas_one_current
  on public.practice_areas ((true)) where end_year is null;

alter table public.practice_areas enable row level security;

drop policy if exists "anon select practice_areas" on public.practice_areas;
create policy "anon select practice_areas"
  on public.practice_areas for select using (true);
drop policy if exists "owner all practice_areas" on public.practice_areas;
create policy "owner all practice_areas"
  on public.practice_areas for all
  using (auth.jwt() ->> 'email' = 'ajiboladolapogenius@gmail.com')
  with check (auth.jwt() ->> 'email' = 'ajiboladolapogenius@gmail.com');

-- Placeholder wording; edit in admin before cutover.
insert into public.practice_areas (title, summary, start_year, end_year, tools, sort_order)
select * from (values
  ('Full-stack engineering', 'Web, mobile and APIs, from schema to store.', 2019, null::integer,
    array['TypeScript','Next.js','React Native','Supabase','Python'], 1),
  ('Product and brand design', 'Interfaces, identities and design systems.', 2016, 2024,
    array['Figma','Design systems'], 2),
  ('Teaching and mentoring', 'Teaching software engineering to new developers.', 2019, 2025,
    array['Curriculum','Code review'], 3)
) as seed(title, summary, start_year, end_year, tools, sort_order)
where not exists (select 1 from public.practice_areas);

-- 2. experience_entries: admin only. To restore public reads:
--   create policy "anon select experience_entries"
--     on public.experience_entries for select using (true);
drop policy if exists "anon select experience_entries" on public.experience_entries;

-- 3. contact_messages: allow the 'cv' reason
alter table public.contact_messages
  drop constraint if exists contact_messages_reason_allowed;
alter table public.contact_messages
  add constraint contact_messages_reason_allowed
  check (
    reason is null or reason in (
      'full-time', 'freelance', 'collaboration', 'mentoring', 'other', 'cv'
    )
  );

-- 4. personal_info: fixed status phrase
alter table public.personal_info
  add column if not exists availability_status text not null default 'open';
alter table public.personal_info
  drop constraint if exists personal_info_availability_status_allowed;
alter table public.personal_info
  add constraint personal_info_availability_status_allowed
  check (availability_status in ('open', 'booked', 'closed'));
