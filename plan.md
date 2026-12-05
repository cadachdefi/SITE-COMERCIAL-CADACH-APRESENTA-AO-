# Plano — Cadach Consultoria DeFi

## Abordagem de implementação

Criar uma landing page institucional responsiva em React/TypeScript dentro do starter React/Express/tRPC/Drizzle. A página principal será uma experiência one-page orientada à conversão, com navegação por âncoras, cards de serviços, prova social preparada para edição e uma triagem estratégica interativa em quatro etapas. O formulário será persistido no backend por uma procedure pública tRPC quando o banco estiver disponível, com estrutura de dados compatível com futura automação para Apollo.io; até a configuração do CRM, o usuário recebe um resumo pronto para WhatsApp e um CTA de agendamento.

O projeto já tem Server e Database habilitados. O lead model será mantido em `drizzle/schema.ts`, o acesso ficará em `server/db.ts` e a mutação em `server/routers.ts`. A integração com Apollo não será inventada sem endpoint, token e mapeamento fornecidos: a interface e o payload ficam preparados para essa conexão.

## Estrutura do projeto

- `client/src/pages/Home.tsx`: página institucional, navegação e triagem em etapas.
- `client/src/index.css`: sistema visual Cadach, responsividade, animações e componentes de marketing.
- `client/public/CADACH01.png`: logo fornecida pela Cadach.
- `server/routers.ts`: procedure pública para recebimento de triagens.
- `server/db.ts`: persistência opcional das triagens.
- `drizzle/schema.ts`: tabela `strategicLeads` com perfil, dores, interesses e contato.
- `public/manus-routes.json`: manifesto da rota pública.

## Direção visual

### Estilos considerados

- **Private capital editorial** (0,06): sofisticado, silencioso e orientado à confiança institucional.
- **Fintech glassmorphism** (0,04): superfícies translúcidas, glow e dados em camadas.
- **Consultoria executiva clássica** (0,02): branco, azul corporativo e grid tradicional.

Escolhido: **Private capital editorial** com acentos fintech controlados.

### Design Movement

Private capital editorial com infraestrutura digital: uma interface de consultoria estratégica que combina a austeridade de um family office com a precisão de uma plataforma financeira global.

### Core Principles

1. **Autoridade silenciosa** — poucas promessas, muita clareza e hierarquia tipográfica.
2. **Fluxo orientado a decisão** — cada seção responde uma dúvida e conduz à triagem.
3. **Tecnologia com contenção** — linhas, grids e brilho apenas como sinais de sistema, nunca como decoração excessiva.
4. **Confiança operacional** — linguagem de processo, discrição, não custódia e adequação ao perfil.

### Color Philosophy

Azul-marinho quase preto cria profundidade e sensação de infraestrutura. O ciano da logo é a assinatura proprietária e aparece em ações, indicadores e linhas de conexão. Cinzas azulados sustentam leitura; branco quente reduz a sensação de dashboard genérico.

### Layout Paradigm

Composição editorial assimétrica: coluna principal de narrativa à esquerda e uma coluna de prova/interface à direita. Seções são conectadas por linhas verticais finas, marcadores numerados e painéis que parecem módulos de uma infraestrutura, não uma grade de cards genérica.

### Signature Elements

- Linha vertical de progresso e marcadores `01—04` para orientar a leitura.
- Painéis escuros com bordas ciano translúcidas e ruído de grade muito sutil.
- “CADACH / STRATEGIC OFFICE” como microassinatura de sistema.

### Interaction Philosophy

Interações devem ser calmas e úteis: hover revela contexto, seleção da triagem altera o estado visual com clareza, e a página usa scroll suave entre assuntos. Nada deve competir com o CTA ou sugerir promessa de rentabilidade.

### Animation

Entrada suave de opacidade e deslocamento vertical; orbes com movimento lento; brilho de borda em hover; progresso da triagem animado em 240ms. Evitar parallax pesado e loops rápidos.

### Typography System

Usar `Manrope` como sans principal para precisão e `DM Serif Display` apenas em frases-chave de posicionamento. Títulos com tracking negativo, corpo entre 15–18px e microcopy em caixa alta com tracking amplo.

### Brand Essence

**Posicionamento:** Cadach estrutura caminhos financeiros globais para empresas e investidores que precisam operar com mais clareza, limite e estratégia. **Personalidade:** criteriosa, discreta, visionária.

### Brand Voice

Direta, consultiva e segura, sem prometer resultado financeiro. Exemplos: “Estratégia para quando o convencional deixa de acompanhar a operação.” / “Antes de falar em solução, entendemos a estrutura que você precisa proteger.”

### Wordmark & Logo

Usar a marca original fornecida pelo cliente, com tratamento em escala reduzida no cabeçalho e selo vertical no rodapé. Não reconstruir o logotipo em fonte genérica.

### Signature Brand Color

Ciano Cadach `#59C3D0`, utilizado como ponto de ação e conexão, nunca como preenchimento dominante.

## Fluxo de triagem

1. Perfil: empresa, investidor ou ambos.
2. Dores: bitributação, bloqueio, limite transacional, globalização e crédito.
3. Interesses: DeFi sem custódia, contas globais/IBAN/SWIFT, crédito, alavancagem e escrow.
4. Contexto e contato: nome, empresa, WhatsApp, e-mail e janela de conversa.

Ao concluir, a tela exibe o resumo e monta um link de WhatsApp com os dados selecionados. A mutação tRPC tenta persistir a resposta sem bloquear a conversão caso o banco esteja indisponível.

## Integração futura

O payload `strategicLeads` foi desenhado para mapear campos a um contato/lead do Apollo.io. Para ativar o envio real, será necessário configurar credenciais e endpoint autorizados em um próximo passo; até lá, nenhum segredo ou integração fictícia será incluído.


## Redesign inspirado na referência enviada

A primeira landing page foi substituída por uma apresentação imersiva em capítulos, usando scroll-snap, navegação persistente, progresso `01 / 05`, controles de avanço/retorno e palco espacial com linhas de conexão. A referência foi usada apenas para extrair o princípio de storytelling financeiro visual; textos, marca e símbolos da Cadach permanecem próprios. O CTA final abre a triagem em modal, mantendo o caminho de conversão sem quebrar a experiência narrativa.

## Ajustes de identidade e parceiros

A interface foi traduzida para português do Brasil. A primeira tela usa a imagem original `CADACH01.png` sem reconstruir o símbolo em CSS. O encerramento agora apresenta os parceiros oficiais informados pelo cliente: bib Capital, Capital Invest, Ether Global, Divipay e B&K PAY.
