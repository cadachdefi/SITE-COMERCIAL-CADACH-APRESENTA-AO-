export type FrictionPain = {
  id: string;
  title: string;
  copy: string;
  headline: string;
  metric: string;
  metricLabel: string;
  consequence: string;
  admission: string;
  video: string;
};

/**
 * Fricções financeiras da Etapa 02.
 * `copy` alimenta a triagem; os demais campos constroem a cena de dor.
 * Valores são exemplos ilustrativos da fricção, nunca cotações.
 */
export const frictionPains: FrictionPain[] = [
  {
    id: "bitributacao",
    title: "Bitributação",
    copy: "Uma venda atravessada por descontos sucessivos antes de chegar ao caixa.",
    headline: "R$ 1.000 entram.\nR$ 950 chegam ao caixa.",
    metric: "−5%",
    metricLabel: "exemplo de desconto acumulado antes da primeira decisão",
    consequence: "O imposto já foi pago na venda e volta a aparecer na rota seguinte. Quando o dinheiro finalmente para, ninguém sabe dizer quanto ficou pelo caminho.",
    admission: "Já paguei imposto mais de uma vez pela mesma receita.",
    video: "/videos/pain-bitributacao.mp4",
  },
  {
    id: "bloqueio",
    title: "Bloqueio de contas",
    copy: "Um pagamento relevante retido por dias quando a operação precisa avançar.",
    headline: "Um pagamento parado\né um negócio parado.",
    metric: "30 dias",
    metricLabel: "análise sem prazo, sem interlocutor e sem previsão",
    consequence: "Folha, fornecedor e cliente esperando a mesma resposta. O caixa segue comprometido mesmo com a operação travada.",
    admission: "Já tive conta ou pagamento retido sem prazo de resposta.",
    video: "/videos/pain-bloqueio.mp4",
  },
  {
    id: "limites",
    title: "Limite transacional",
    copy: "A estrutura atual não acompanha o volume real do negócio.",
    headline: "O volume cresceu.\nO limite ficou no ano passado.",
    metric: "1 por operação",
    metricLabel: "cada pagamento acima da régua vira exceção manual",
    consequence: "A tesouraria deixa de operar e passa a pedir autorização. A estrutura dita o ritmo do negócio, não o contrário.",
    admission: "Já fragmentei um pagamento para caber no limite.",
    video: "/videos/pain-limites.mp4",
  },
  {
    id: "global",
    title: "Transação internacional",
    copy: "Rotas globais lentas, caras e sujeitas a descontos no caminho.",
    headline: "Cada fronteira cobra um\npedágio que você não negociou.",
    metric: "−10% · −8%",
    metricLabel: "spread, câmbio e tarifas somados na mesma remessa",
    consequence: "O dinheiro sai cheio e chega mais magro. O custo real da rota quase nunca aparece numa linha só do extrato.",
    admission: "Nunca sei o custo total de uma remessa antes de enviar.",
    video: "/videos/pain-global.mp4",
  },
  {
    id: "credito",
    title: "Carência de crédito",
    copy: "Capital disponível, mas sem desenho competitivo para o projeto.",
    headline: "O capital existe.\nO desenho do crédito, não.",
    metric: "0 estrutura",
    metricLabel: "garantia, prazo e carência tratados como detalhe",
    consequence: "Sem desenho, o crédito chega caro, curto e na hora errada — ou simplesmente não chega quando o projeto precisa.",
    admission: "Tenho patrimônio, mas não consigo transformá-lo em crédito competitivo.",
    video: "/videos/pain-credito.mp4",
  },
  {
    id: "escuro",
    title: "Investimentos às escuras",
    copy: "Quando o capital entra, a porta fecha e a visibilidade desaparece.",
    headline: "O dinheiro entrou.\nA visibilidade saiu.",
    metric: "+0,5% / mês",
    metricLabel: "taxas de gestão que corroem o retorno sem aparecer",
    consequence: "Sem extrato, sem governança e sem saída clara, o investimento deixa de ser estratégia e vira confiança cega.",
    admission: "Não acompanho cada movimento do meu capital em tempo real.",
    video: "/videos/pain-escuro.mp4",
  },
];

/** Frase de veredito conforme o número de fricções que o visitante reconhece. */
export function frictionVerdict(count: number): string {
  if (count === 0) return "Marque as fricções que você já viveu. A conta começa aí.";
  if (count === 1) return "Uma fricção isolada já custa caro. Duas viram padrão.";
  if (count <= 3) return "Isso não é azar operacional. É estrutura.";
  return "Sua operação está pagando por uma estrutura que não foi desenhada para ela.";
}
