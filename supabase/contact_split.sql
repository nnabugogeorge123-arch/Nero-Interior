-- Nero Interior · WhatsApp / phone split
-- Run this ONCE in the Supabase SQL editor. Safe to re-run: every statement is
-- idempotent and no row is dropped or rewritten beyond filling an empty column.
--
-- The welcome dialog and the quote desk now ask for the WhatsApp line and the other
-- number separately, so both are stored. The storefront also works before this runs —
-- it strips the unknown column and retries the insert — but the number is only kept
-- once the column exists.

alter table public.visitor_leads
  add column if not exists whatsapp text;

alter table public.customer_requests
  add column if not exists whatsapp text;

-- `state` arrived with the same round of intake changes. Already present? No-op.
alter table public.customer_requests
  add column if not exists state text;

-- Leads filed before the split gave one number, and it was the line they wanted the
-- studio to answer, so it stands in for the WhatsApp column.
update public.visitor_leads
  set whatsapp = phone
  where whatsapp is null and phone is not null;

update public.customer_requests
  set whatsapp = phone
  where whatsapp is null and phone is not null;

-- Check it landed:
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name in ('visitor_leads', 'customer_requests')
  and column_name in ('whatsapp', 'phone', 'email', 'state')
order by table_name, column_name;
