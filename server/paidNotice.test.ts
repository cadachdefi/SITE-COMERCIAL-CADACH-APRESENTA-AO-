import { describe, expect, it } from "vitest";
import {
  buildPaidNoticeText,
  extractRegistrationCode,
  gmailComposeUrl,
  isPaidNoticeSent,
  markPaidNoticeSentInNotes,
  paidNoticePendingNote,
} from "@shared/paidNotice";

const input = { name: "Ana Paula Souza", email: "ana@example.com", code: "CAD-ABC123" };

describe("paid notice manual email", () => {
  it("builds the approved text with first name and code, without removed phrases", () => {
    const text = buildPaidNoticeText(input);
    expect(text).toContain("Olá, Ana.");
    expect(text).toContain("Obrigado pela confiança!");
    expect(text).toContain("em até 24 horas, você recebe neste e-mail a confirmação e o link");
    expect(text).toContain("Seu código de pré-cadastro: CAD-ABC123");
    expect(text).toContain("Não precisa enviar comprovante.");
    expect(text).toContain("nome de quem pagou");
    expect(text).toContain("Equipe Cadach\ncadach.defi@gmail.com");
    expect(text).not.toContain("Nossa equipe confere o seu Pix.");
    expect(text).not.toContain("Completar cadastro");
    expect(text).not.toContain("48 horas");
  });

  it("pending note carries marker, subject and approved text", () => {
    const note = paidNoticePendingNote(input);
    expect(note).toContain("E-MAIL PÓS-PAGO PENDENTE DE ENVIO MANUAL");
    expect(note).toContain("Assunto: Recebemos seu aviso de pagamento — Cadach");
    expect(note).toContain("CAD-ABC123");
  });

  it("gmail compose url is prefilled with to/subject/body", () => {
    const url = new URL(gmailComposeUrl(input));
    expect(url.origin + url.pathname).toBe("https://mail.google.com/mail/");
    expect(url.searchParams.get("view")).toBe("cm");
    expect(url.searchParams.get("to")).toBe("ana@example.com");
    expect(url.searchParams.get("su")).toBe("Recebemos seu aviso de pagamento — Cadach");
    expect(url.searchParams.get("body")).toContain("Olá, Ana.");
  });

  it("marking sent is idempotent", () => {
    const once = markPaidNoticeSentInNotes("Status: aguardando conferência.");
    expect(once).toContain("E-MAIL PÓS-PAGO ENVIADO MANUALMENTE em ");
    expect(isPaidNoticeSent(once)).toBe(true);
    expect(markPaidNoticeSentInNotes(once)).toBe(once);
    expect(isPaidNoticeSent("E-MAIL PÓS-PAGO PENDENTE DE ENVIO MANUAL")).toBe(false);
  });

  it("extracts the registration code from lead notes", () => {
    expect(extractRegistrationCode("Código do pré-cadastro: CAD-XYZ789.")).toBe("CAD-XYZ789");
    expect(extractRegistrationCode("sem código")).toBeNull();
    expect(extractRegistrationCode(null)).toBeNull();
  });
});
