# Avaliação Atitudinal — IFSUL

Aplicação estática para GitHub Pages, com armazenamento no Supabase.

## Arquivos
- `index.html`: página inicial com os três acessos.
- `form.html`: formulário parametrizado por turma.
- `admin.html`: painel do professor.
- `assets/config.js`: URL e chave pública do Supabase.
- `supabase_setup.sql`: criação da tabela e políticas de segurança.

## Banco Supabase
O projeto Supabase já foi configurado. O script SQL original deve conter o e-mail administrativo no lugar de `SUBSTITUA_PELO_SEU_EMAIL`. O usuário administrativo deve existir em Authentication > Users.

**Segurança:** nunca coloque a chave `service_role` no site. A chave publishable é usada no navegador com políticas RLS ativas. Estudantes podem inserir avaliações, mas não consultar registros.

## Publicar no GitHub Pages
1. No repositório, abra Settings > Pages.
2. Em Build and deployment, selecione Deploy from a branch.
3. Selecione `main` e `/ (root)` e salve.
4. Aguarde a publicação.

## Links após publicação
- Página inicial: `https://profdiogofranchi.github.io/avaliacao-atitudinal-ifsul/`
- Controle e Instrumentação — 4º manhã: `.../form.html?turma=controle-manha`
- Controle e Instrumentação — 4º tarde: `.../form.html?turma=controle-tarde`
- Introdução à Automação — 1º manhã: `.../form.html?turma=intro-manha`
- Painel do professor: `.../admin.html`

## Cálculo
- Cada um dos sete critérios contribui com sua nota × 0,06 (total máximo de 42 pontos).
- Nota global do estudante: nota global × 0,08 (máximo de 8 pontos).
- Parcela do estudante: soma direta dos sete critérios ponderados com a nota global (máximo 50 pontos).
- Parcela do professor: nota do professor × 0,50 (máximo 50 pontos).
- Nota final (0 a 1): (parcela do estudante + parcela do professor) ÷ 100.
- A média dos sete critérios é apenas informativa e não entra no cálculo da pontuação.

Exemplo: critérios 100, 80, 100, 90, 100, 90 e 100; nota global 80%; nota do professor 50%. Critérios: 39,6 pontos; global: 6,4; estudante: 46,0; professor: 25,0. Nota final: 0,710.

## Observações
- Não há validação de identidade nem bloqueio de envios duplicados; o painel sinaliza matrícula ou e-mail repetido.
- Os dados ficam no Supabase, não no GitHub. Exporte cópias periódicas em CSV.
- Antes de usar com estudantes, faça um envio de teste e confira se aparece no painel.
