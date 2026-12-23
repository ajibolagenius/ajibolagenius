-- Lab index: each entry is one link. A relative href (/lab/<slug>) opens a
-- page inside the site; an absolute https href opens the hosted tool.
create table if not exists public.lab_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 80),
  summary text not null check (char_length(summary) between 1 and 200),
  href text not null check (href ~ '^(/[^/]|https://)'),
  kind text not null default 'experiment' check (kind in ('tool', 'toy', 'experiment')),
  status text not null default 'live' check (status in ('live', 'beta')),
  cover_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.lab_items enable row level security;

drop policy if exists "anon select lab_items" on public.lab_items;
create policy "anon select lab_items"
  on public.lab_items for select using (true);
drop policy if exists "owner all lab_items" on public.lab_items;
create policy "owner all lab_items"
  on public.lab_items for all
  using (auth.jwt() ->> 'email' = 'ajibolaakelebe@gmail.com')
  with check (auth.jwt() ->> 'email' = 'ajibolaakelebe@gmail.com');

-- The three toys that already ship in code.
insert into public.lab_items (slug, title, summary, href, kind, sort_order) values
  ('vintage-radio', 'Vintage Radio', 'A tuner for lo-fi stations. Shift+M plays it anywhere on the site.', '/lab/vintage-radio', 'toy', 0),
  ('mesh-lab', 'Mesh Lab', 'A three.js scene you can turn and play with.', '/lab/mesh-lab', 'experiment', 1),
  ('color-lab', 'Color Lab', 'Check the contrast of two colours against WCAG.', '/lab/color-lab', 'tool', 2)
on conflict (slug) do nothing;
