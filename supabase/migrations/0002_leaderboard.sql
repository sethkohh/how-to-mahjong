-- Ranks players by first-try correct answers. Ties go to whoever got there first.
create or replace view public.leaderboard with (security_invoker = true) as
  select player_id, count(*)::int as correct,
         rank() over (order by count(*) desc, max(created_at))::int as place
  from public.attempts where correct group by player_id;

grant select on public.leaderboard to anon;
