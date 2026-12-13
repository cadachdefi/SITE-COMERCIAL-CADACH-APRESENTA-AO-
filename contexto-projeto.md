# Notas de contexto — projeto Cadach (Manus)

- Diretório do projeto: `/home/ubuntu/cadach` (Manus Webdev, resource `wdp_a880e496e2235fab6cc74095`).
- Repositório fonte: GitHub `cadachdefi/SITE-COMERCIAL-CADACH-APRESENTA-AO-` (branch `main`), adicionado como remote `github` no repositório do projeto.
- Stack mantida: React 19 + TypeScript + Vite (Tailwind 4), backend Express/tRPC, Drizzle + MySQL gerenciado (tabela `strategic_leads`).
- Servidor de desenvolvimento: `pnpm dev` na porta 3000 (declarado em `runtime/dev-commands`).
- Checkpoints recentes: `8c6b52d` (nova Etapa 2), `7a968a6` (vídeos das dores), `1a88340` (correção de rodapé mobile), `be771ad` (importação do site).
- Etapa 2: componente `client/src/components/FrictionStage.tsx`, dados em `client/src/data/frictionPains.ts`, estilos `.f2-*` no fim de `client/src/index.css`. Vídeos em `client/public/videos/pain-*.mp4`.
- Menu do site: `nav.chapter-menu` dentro de `client/src/pages/Home.tsx` (aberto pelo botão `.immersive-menu`), com `.menu-utility`, `.menu-divider` e a lista de capítulos.
- Página externa de análise de carteira: https://walletscan-2ctfccst.manus.space — título "Cadach WalletScan — Inteligência de Carteiras DeFi" (diagnóstico somente leitura de carteiras EVM, risco DeFi, tokens, concentração e relatório Money Lego). Responde HTTP 200.
- Publicação automática desligada (`publishing.auto_publish: false`); entregas via checkpoint.

## Versão atual (13/12/2026)

Landing clara estilo Mercury (commit do GitHub `c268973` + `60ff3b9`), sem os capítulos em scroll-snap. Seções: hero com painel "Conta global", dores, produtos (5, incluindo Caixa Tokenizado), como funciona, prova social, fundadora e CTA final. Menu: Produtos, Como funciona, Parceiros, Análise de carteira (WalletScan), Área da equipe (https://cadach.manus.space/) e Contato. O componente `FrictionStage.tsx` ficou sem uso (mantido no repositório).
Ajustes feitos aqui: logo horizontal em azul-marinho (`client/public/cadach-logo-horizontal.png`, gerada a partir de `CADACH01.png`) no cabeçalho e rodapé, menu sem quebra de linha de 1440 a 960 px, e cabeçalho com largura máxima de 1340 px.
