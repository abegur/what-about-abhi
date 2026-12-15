-- supabase/migrations/20261215000000_analytics_v2.sql
-- Analytics for the checkout site (prototypes/checkout/TRACKING.md), Phase 1 of the port.
-- Run once in the Supabase SQL editor. Touches only page_events and ai_insights_cache:
-- the exercise tracker tables (training_plan, workout_logs, recalibration_log) are left alone.
-- Safe to run more than once.

-- ── Server-only access ───────────────────────────────────────────────────────
-- The site reads and writes analytics only through the service role, on the server.
-- Row-level security with no policies means the public anon key can do neither.

alter table page_events enable row level security;
alter table ai_insights_cache enable row level security;

-- ── Faster counts for the new events (metadata.v = 2) ───────────────────────

create index if not exists idx_page_events_v2_name_time
  on page_events (event_name, created_at desc)
  where (metadata->>'v') = '2';

-- ── The public numbers on the Track your order sheet ────────────────────────
-- People are counted, not clicks (one visit opening a card three times is one).
-- Sheets opened automatically by an old address (metadata.via = 'link') are not counted as taps.

create or replace function public_stats()
returns jsonb
language sql
stable
set search_path = public
as $$
  with v2 as (
    select event_name, session_id, metadata, created_at
    from page_events
    where (metadata->>'v') = '2'
  ),
  taps as (
    select * from v2 where coalesce(metadata->>'via', 'tap') <> 'link'
  ),
  -- Visits as the dashboard counts them (lib/analyticsSummary.ts): visits under 5 seconds are left out.
  -- seconds is checked to be a number first, so a malformed event can never break the count.
  visits as (
    select session_id,
           greatest(
             coalesce(max(case when event_name = 'page_exit' and metadata->>'seconds' ~ '^[0-9]+(\.[0-9]+)?$'
                               then (metadata->>'seconds')::numeric end), 0),
             extract(epoch from max(created_at) - min(created_at))
           ) as seconds,
           bool_or(event_name = 'section_view' and metadata->>'step' = 'summary') as reached_contact,
           min(created_at) filter (where event_name = 'checkout') as checkout_at
    from v2
    group by session_id
  ),
  counted as (
    select * from visits where seconds >= 5
  ),
  -- The card or project most checkouts opened before pressing Get in touch
  contact_drivers as (
    select coalesce(t.metadata->>'card', t.metadata->>'project') as id, count(distinct t.session_id) as people
    from taps t
    join counted c on c.session_id = t.session_id and c.checkout_at is not null and t.created_at <= c.checkout_at
    where t.event_name in ('experience_open', 'project_open')
    group by 1
  )
  select jsonb_build_object(
    'visitors_this_month', (
      select count(distinct coalesce(metadata->>'visitor_id', session_id))
      from v2
      where event_name = 'page_view' and created_at >= date_trunc('month', now())
    ),
    'most_opened_experience', (
      select jsonb_build_object('id', metadata->>'card', 'people', count(distinct session_id))
      from taps
      where event_name = 'experience_open' and metadata->>'card' is not null
      group by metadata->>'card'
      order by count(distinct session_id) desc, metadata->>'card'
      limit 1
    ),
    'most_opened_project', (
      select jsonb_build_object('id', metadata->>'project', 'people', count(distinct session_id))
      from taps
      where event_name = 'project_open' and metadata->>'project' is not null
      group by metadata->>'project'
      order by count(distinct session_id) desc, metadata->>'project'
      limit 1
    ),
    'easter_eggs_found', (
      select count(distinct session_id) from v2 where event_name = 'promo_open'
    ),
    -- The two Insights lines. Each stays null until there is enough to say (3 checkouts, 20 visits),
    -- and the sheet shows "Still counting" instead.
    'contact_driver', (
      select jsonb_build_object('id', id, 'people', people)
      from contact_drivers
      where id is not null and (select count(*) from counted where checkout_at is not null) >= 3
      order by people desc, id
      limit 1
    ),
    'contact_reach', (
      select round(count(*) filter (where reached_contact)::numeric / count(*), 2)
      from counted
      having count(*) >= 20
    ),
    'updated_at', now()
  );
$$;

revoke all on function public_stats() from public, anon, authenticated;
grant execute on function public_stats() to service_role;
