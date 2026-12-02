# Fluxo completo de uma família (base fictícia única) — implementação

Feito direto pelo Orquestrador, a pedido explícito do usuário ("faça isso"), sem passar pelo Antigravity.
Revisão pelo `reviewer` não foi feita.

## O que mudou
- `src/lib/ijcContexto.ts` (novo): família em contexto (Cuidador logado ou `?familia=` da equipe) e chaves por família.
- `src/pages/ijc/base.ts` (novo): base fictícia única — 13 famílias semeadas, matrícula, senha e primeiro acesso, semana liberada, envios (data, assistido), risco, respostas fictícias, escores T0/T1/T2, certificado, reiniciar demonstração.
- `data/ijc/jornada.ts`, `termos.ts`, `FormularioIJC.tsx`: progresso, termos, documentos, rascunhos e respostas por família; leitura com resposta fictícia; escores no topo para o Supervisor.
- `notificacoes.ts`: avisos com família, gravados de verdade (sem exemplos fixos); hrefs abrem o formulário da família.
- `multiplicador/dados.ts`: status reais vindos da base; relatórios com datas reais.
- `GerenciarMatriculas.tsx`: aba Famílias (matricular, convite, reativar), status reais, links "preencher por" a família.
- `PainelIjc.tsx`: painéis com dados reais; Supervisor com risco, conferência + certificado e resultados dos instrumentos.
- `SemanaPage.tsx` / `IjcShell.tsx` / `AceiteTermos.tsx`: faixa da família para a equipe, semanas bloqueadas, liberação ao concluir, sino por perfil, aviso do vídeo.
- `LoginPage.tsx`: login da família com senha, primeiro acesso, contas de demonstração, reiniciar.
- `ConvitePage.tsx` + rota `/ijc/convite`: e-mail de boas-vindas.
- `AutoPreencher.tsx`: respostas realistas; risco só quando `window.__ijcRisco`.

## Validação
- `npx tsc --noEmit`: sem erros.
- Roteiro Playwright ponta a ponta (matrícula → convite → primeiro acesso → termos → semanas → envio → devolutiva → T0 → risco → resultados → certificado → recusa/reativação): 36 telas, sem erros de página.

## Pendências
- Respostas das questões fora dos relatórios; vídeo não sai do navegador; dados só no navegador.
