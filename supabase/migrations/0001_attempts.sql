-- One row per player per question: their first answer. Powers the live room stats.
create table if not exists public.attempts (
  player_id uuid not null,
  question_id text not null check (char_length(question_id) between 1 and 40),
  correct boolean not null,
  created_at timestamptz not null default now(),
  primary key (player_id, question_id)
);

alter table public.attempts enable row level security;
drop policy if exists "anyone can read attempts" on public.attempts;
drop policy if exists "anyone can answer" on public.attempts;
create policy "anyone can read attempts" on public.attempts for select to anon using (true);
create policy "anyone can answer" on public.attempts for insert to anon with check (true);
revoke all on public.attempts from anon;
grant select on public.attempts to anon;
grant insert (player_id, question_id, correct) on public.attempts to anon;

create or replace view public.question_stats with (security_invoker = true) as
  select question_id, count(*)::int as answers, count(*) filter (where correct)::int as correct
  from public.attempts group by question_id;

create or replace view public.room_stats with (security_invoker = true) as
  select count(distinct player_id)::int as players, count(*)::int as answers,
         count(*) filter (where correct)::int as correct
  from public.attempts;

grant select on public.question_stats, public.room_stats to anon;

do $$ begin
  alter publication supabase_realtime add table public.attempts;
exception when duplicate_object then null; end $$;
