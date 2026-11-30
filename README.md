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
- Autoavaliação dos critérios: média dos sete itens × 0,42.
- Nota global: nota global × 0,08.
- Parcela do estudante: soma dos dois resultados (máximo 50 pontos).
- Parcela do professor: nota do professor × 0,50.
- Nota final (0 a 1): (parcela do estudante + parcela do professor) ÷ 100.

Exemplo: média dos critérios 80%, nota global 90% e nota do professor 85%. Resultado: (80×0,42 + 90×0,08 + 85×0,50) ÷ 100 = 0,833.

## Observações
- Não há validação de identidade nem bloqueio de envios duplicados; o painel sinaliza matrícula ou e-mail repetido.
- Os dados ficam no Supabase, não no GitHub. Exporte cópias periódicas em CSV.
- Antes de usar com estudantes, faça um envio de teste e confira se aparece no painel.
