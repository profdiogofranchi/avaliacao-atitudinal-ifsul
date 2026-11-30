-- No Supabase SQL Editor, substitua SUBSTITUA_PELO_SEU_EMAIL pelo e-mail administrativo antes de executar.
create extension if not exists pgcrypto;
create table if not exists public.attitudinal_assessments (
 id uuid primary key default gen_random_uuid(),
 class_code text not null check (class_code in ('controle-manha','controle-tarde','intro-manha')),
 class_label text not null, full_name text not null, enrollment text not null, email text not null,
 criteria_scores integer[] not null check (array_length(criteria_scores,1)=7),
 criteria_average numeric(6,2) not null, global_score integer not null check (global_score between 0 and 100),
 student_points numeric(7,3) not null, teacher_score numeric(5,2) null check (teacher_score between 0 and 100),
 created_at timestamptz not null default now()
);
alter table public.attitudinal_assessments enable row level security;
grant insert on table public.attitudinal_assessments to anon, authenticated;
grant select on table public.attitudinal_assessments to authenticated;
revoke update on table public.attitudinal_assessments from authenticated;
grant update (teacher_score) on table public.attitudinal_assessments to authenticated;
drop policy if exists "Public can submit assessments" on public.attitudinal_assessments;
create policy "Public can submit assessments" on public.attitudinal_assessments for insert to anon, authenticated with check (
 class_code in ('controle-manha','controle-tarde','intro-manha') and array_length(criteria_scores,1)=7
 and criteria_average between 0 and 100 and global_score between 0 and 100 and student_points between 0 and 50
 and teacher_score is null and not exists (select 1 from unnest(criteria_scores) as score where score < 0 or score > 100 or score % 10 <> 0)
);
drop policy if exists "Professor can read assessments" on public.attitudinal_assessments;
create policy "Professor can read assessments" on public.attitudinal_assessments for select to authenticated using ((auth.jwt() ->> 'email') = 'SUBSTITUA_PELO_SEU_EMAIL');
drop policy if exists "Professor can update teacher score" on public.attitudinal_assessments;
create policy "Professor can update teacher score" on public.attitudinal_assessments for update to authenticated
using ((auth.jwt() ->> 'email') = 'SUBSTITUA_PELO_SEU_EMAIL')
with check ((auth.jwt() ->> 'email') = 'SUBSTITUA_PELO_SEU_EMAIL');
create or replace function public.calculate_attitudinal_scores() returns trigger language plpgsql as $$
begin
 new.criteria_average := (select avg(score)::numeric(6,2) from unnest(new.criteria_scores) as score);
 -- Soma ponderada exata: cada critério vale 6 pontos percentuais; a nota global vale 8.
 -- Não utilizar a média arredondada como base do cálculo da pontuação.
 new.student_points := round(((select sum(score)::numeric from unnest(new.criteria_scores) as score) * 0.06 + new.global_score * 0.08)::numeric,3);
 new.teacher_score := null; return new;
end; $$;
drop trigger if exists trg_calculate_attitudinal_scores on public.attitudinal_assessments;
create trigger trg_calculate_attitudinal_scores before insert on public.attitudinal_assessments for each row execute function public.calculate_attitudinal_scores();
create index if not exists idx_attitudinal_class on public.attitudinal_assessments(class_code);
create index if not exists idx_attitudinal_enrollment on public.attitudinal_assessments(lower(enrollment));
create index if not exists idx_attitudinal_email on public.attitudinal_assessments(lower(email));
create index if not exists idx_attitudinal_created on public.attitudinal_assessments(created_at desc);