-- Tighten lab_items.href: internal routes (/lab/x) or a well-formed https URL
-- with a dotted host, a port up to 65535, then a path, query or fragment.
-- Rows already in the table must pass. Safe to re-run.
alter table public.lab_items drop constraint if exists lab_items_href_check;
alter table public.lab_items add constraint lab_items_href_check check (
  href ~ '^/[a-z0-9][a-z0-9/_-]*$'
  or href ~ '^https://[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(:(6553[0-5]|655[0-2][0-9]|65[0-4][0-9]{2}|6[0-4][0-9]{3}|[1-5][0-9]{4}|[0-9]{1,4}))?([/?#][^[:space:]]*)?$'
);
