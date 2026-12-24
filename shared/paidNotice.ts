/**
 * E-mail pós-"Já paguei" da página /conta-pf — fonte única do texto aprovado.
 *
 * Sem envio automático (decisão da Flávia em 24/12/2026): o clique grava o
 * lead como pendente de envio manual e ela envia pelo CRM de leads (/leads),
 * que abre o Gmail com este texto preenchido.
 */

export const PAID_NOTICE_SUBJECT = "Recebemos seu aviso de pagamento — Cadach";
export const PAID_NOTICE_PENDING_MARKER = "E-MAIL PÓS-PAGO PENDENTE DE ENVIO MANUAL";
export const PAID_NOTICE_SENT_MARKER = "E-MAIL PÓS-PAGO ENVIADO MANUALMENTE";

export type PaidNoticeInput = {
  name: string;
  email: string;
  code: string;
};

export function extractRegistrationCode(notes?: string | null): string | null {
  if (!notes) return null;
  const match = notes.match(/CAD-[A-Z0-9]{6}/i);
  return match ? match[0].toUpperCase() : null;
}

export function buildPaidNoticeText(input: PaidNoticeInput): string {
  const firstName = input.name.trim().split(/\s+/)[0] || input.name.trim();
  return [
    `Olá, ${firstName}.`,
    "",
    "Obrigado pela confiança! Recebemos seu aviso de pagamento da ativação acompanhada da sua conta em blockchain.",
    "",
    "Agora é com a gente: em até 24 horas, você recebe neste e-mail a confirmação e o link para abrir a sua conta.",
    "",
    `Seu código de pré-cadastro: ${input.code}`,
    "",
    "Não precisa enviar comprovante. Se o Pix foi feito em nome de outra pessoa, responda este e-mail com o nome de quem pagou, para localizarmos mais rápido.",
    "",
    "Este é o nosso e-mail de suporte: qualquer dúvida, é só responder por aqui.",
    "",
    "Equipe Cadach",
    "cadach.defi@gmail.com",
  ].join("\n");
}

/** Nota gravada no lead conta-pf-pago: pendência + texto aprovado p/ envio manual. */
export function paidNoticePendingNote(input: PaidNoticeInput): string {
  return [
    `${PAID_NOTICE_PENDING_MARKER} pelo CRM de leads (Gmail cadach.defi@gmail.com).`,
    `Assunto: ${PAID_NOTICE_SUBJECT}`,
    buildPaidNoticeText(input).replace(/\n+/g, " "),
  ].join(" ");
}

export function isPaidNoticeSent(notes?: string | null): boolean {
  return !!notes && notes.includes(PAID_NOTICE_SENT_MARKER);
}

/** Acrescenta a marca de enviado às notas; idempotente se já marcado. */
export function markPaidNoticeSentInNotes(notes: string | null | undefined, now = new Date()): string {
  const base = (notes ?? "").trim();
  if (isPaidNoticeSent(base)) return base;
  const when = now.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const marker = `${PAID_NOTICE_SENT_MARKER} em ${when} (horário de Brasília).`;
  return base ? `${base} ${marker}` : marker;
}

/** Link do Gmail compose com destinatário, assunto e texto aprovado preenchidos. */
export function gmailComposeUrl(input: PaidNoticeInput): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: input.email.trim(),
    su: PAID_NOTICE_SUBJECT,
    body: buildPaidNoticeText(input),
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
