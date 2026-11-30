-- CORREÇÃO DO CÁLCULO DA AVALIAÇÃO ATITUDINAL
-- Execute este script uma única vez no Supabase > SQL Editor.
-- Não é necessário substituir e-mail: este script não altera políticas de acesso.

create or replace function public.calculate_attitudinal_scores()
returns trigger
language plpgsql
as $$
begin
  -- A média é mantida apenas para exibição informativa.
  new.criteria_average := (
    select avg(score)::numeric(6,2)
    from unnest(new.criteria_scores) as score
  );

  -- Cada critério vale 6 pontos percentuais; nota global vale 8.
  -- A média arredondada não é utilizada neste cálculo.
  new.student_points := round((
    (select sum(score)::numeric from unnest(new.criteria_scores) as score) * 0.06
    + new.global_score * 0.08
  )::numeric, 3);

  -- Nota do professor é preenchida posteriormente no painel.
  new.teacher_score := null;
  return new;
end;
$$;

-- Corrige também registros já enviados, preservando notas originais.
update public.attitudinal_assessments
set student_points = round((
  (select sum(score)::numeric
   from unnest(criteria_scores) as score) * 0.06
  + global_score * 0.08
)::numeric, 3);
