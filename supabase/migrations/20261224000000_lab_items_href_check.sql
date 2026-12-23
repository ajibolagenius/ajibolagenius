-- Tighten lab_items.href: internal routes (/lab/x) or a well-formed https URL
-- with a dotted host, no spaces. Rows already in the table must pass.
alter table public.lab_items drop constraint if exists lab_items_href_check;
alter table public.lab_items add constraint lab_items_href_check check (
  href ~ '^/[a-z0-9][a-z0-9/_-]*$'
  or href ~ '^https://[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(:[0-9]{1,5})?(/[^[:space:]]*)?$'
);
