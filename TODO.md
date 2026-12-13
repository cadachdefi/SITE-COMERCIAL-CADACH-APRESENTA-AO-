# TODO — Cadach Consultoria DeFi

## Entregar uma landing page institucional premium e responsiva

- A página deve comunicar autoridade, posicionamento e confiança para empresas e investidores.
- A identidade deve reutilizar a logo enviada, com cores sofisticadas e assinatura ciano da marca.
- A experiência deve ser futurista sem exageros, com transições suaves, microinterações discretas e boa leitura em desktop e mobile.
- A navegação deve levar o visitante por posicionamento, dores, soluções, prova social, triagem e contato.

## Apresentar as dores que a Cadach atende

- Destacar bitributação, bloqueio de contas, limites transacionais, operação global e carência de crédito.
- Explicar cada dor em linguagem consultiva, sem promessas de resultado ou aconselhamento financeiro personalizado.

## Apresentar serviços e diferenciais

- Exibir gestão de investimentos DeFi sem custódia.
- Exibir contas com altos limites de transação e contas em bancos DeFi no Brasil e no exterior.
- Exibir opções para necessidades de conta SWIFT e IBAN.
- Exibir parceria com estrategistas de alavancagem patrimonial.
- Exibir crédito com melhores taxas no Brasil e no Paraguai como solução a ser analisada conforme perfil.
- Exibir estruturação de conta escrow.
- Reforçar discrição, inteligência estratégica, ausência de custódia dos ativos e atuação sob análise de perfil.

## Incluir prova social editável

- Criar espaço para logos de parceiros e clientes.
- Criar espaço para comentários e depoimentos.
- Criar espaço para prints de resultados autorizados, com placeholders claramente identificados para substituição.
- Pendentes de conteúdo real: foto de Flávia Adão (basta salvar como client/public/flavia-adao.jpg e reativar a tag img em Home.tsx) e os três depoimentos autorizados.

## Implementar a triagem estratégica

- Permitir marcar perfil do visitante: empresa, investidor ou ambos.
- Permitir selecionar múltiplas dores e carências do setor.
- Permitir selecionar múltiplas soluções de interesse.
- Coletar nome, empresa, WhatsApp, e-mail e melhor janela de contato antes do encaminhamento.
- Exibir resumo da triagem concluída.
- Oferecer CTA para WhatsApp e opção de marcar horário com a equipe.
- Persistir as respostas em uma procedure pública quando o banco estiver disponível.
- Manter o payload preparado para integração futura com Apollo.io sem inventar credenciais.

## Fechar com contato e responsabilidade

- Incluir CTA final para diagnóstico estratégico.
- Incluir link de WhatsApp configurável e link de agendamento configurável.
- Incluir aviso de que a Cadach atua como consultoria/estruturação e que informações não constituem recomendação financeira individual.
- Incluir links de privacidade e contato no rodapé.

## Estado da continuação no ambiente Manus

- [x] Importar a branch `main` do repositório `cadachdefi/SITE-COMERCIAL-CADACH-APRESENTA-AO-` para o ambiente de projeto, mantendo React/TypeScript/Vite com backend Express/tRPC e Drizzle.
- [x] Aplicar as migrações do Drizzle e confirmar a tabela `strategic_leads` no banco gerenciado.
- [x] Validar `pnpm check`, `pnpm build` e a procedure pública `leads.submit` (gravação confirmada no banco).
- [x] Manter o servidor de desenvolvimento ativo na porta 3000 com a apresentação em capítulos renderizando em desktop e mobile.
- [x] Corrigir a sobreposição do rodapé fixo sobre os controles de capítulo e o aviso de rolagem em telas de até 600 px.
- [x] Reconstruir a Etapa 02 como um diagnóstico de fricção: uma dor por vez em tela cheia, título que nomeia a perda, custo em destaque com aviso de valor ilustrativo, frase de consequência e botão de reconhecimento ("isso acontece comigo").
- [x] Rotacionar as dores automaticamente até a primeira interação, com barra de progresso por item, e pausar a troca quando o visitante escolhe uma dor ou marca uma fricção.
- [x] Medidor de fricções reconhecidas com veredito progressivo e CTA que abre a triagem já com as dores marcadas na Etapa 02.
- [x] Criar um vídeo curto e objetivo para cada dor da Etapa 2 (bitributação, bloqueio de contas, limite transacional, transação internacional, carência de crédito e investimentos às escuras), com legendas de impacto e reprodução automática em sequência.
- [ ] Definir os próximos ajustes de conteúdo, prova social (logos, depoimentos, prints) e links configuráveis de WhatsApp e agendamento.
- [ ] Preparar o payload das triagens para a futura integração com o Apollo.io.
- [ ] Incluir no rodapé o aviso de que a atuação é de consultoria/estruturação e que as informações não constituem recomendação financeira individual.
