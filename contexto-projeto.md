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
