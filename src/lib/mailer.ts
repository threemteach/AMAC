import path from "node:path";
import nodemailer from "nodemailer";
import { siteEmail } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { ClientQuote } from "@/types/quote";

const STRICT_EMAIL_REGEX = /^[^\s@<>,"'\\]+@[^\s@<>,"'\\]+\.[^\s@<>,"'\\]+$/;

export function parseStrictEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || /[\s\u0000-\u001f\u007f<>]/.test(trimmed)) return null;
  if ((trimmed.match(/@/g) ?? []).length !== 1) return null;
  return STRICT_EMAIL_REGEX.test(trimmed) ? trimmed : null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const clientReplyCopy: Record<Locale, {
  subject: (ref: string) => string;
  greeting: (name: string) => string;
  body: string;
  refLabel: string;
  productLabel: string;
  volumeLabel: string;
  closing: string;
  team: string;
}> = {
  en: {
    subject: (ref) => `We received your request (${ref}) — AMAC Group`,
    greeting: (name) => `Dear ${name},`,
    body: "Thank you for contacting AMAC Group. We have received your enquiry and our export team will review your requirements and get back to you as soon as possible.",
    refLabel: "Reference Number",
    productLabel: "Product",
    volumeLabel: "Estimated Volume",
    closing: "Best regards,",
    team: "AMAC Group Export Team",
  },
  ar: {
    subject: (ref) => `تم استلام طلبك (${ref}) — AMAC Group`,
    greeting: (name) => `أهلاً ${name}،`,
    body: "شكراً لتواصلك مع AMAC Group. لقد استلمنا طلبك بنجاح، وسيقوم فريق التصدير بمراجعة متطلباتك والرد عليك في أقرب وقت ممكن.",
    refLabel: "رقم المرجع",
    productLabel: "المنتج",
    volumeLabel: "الكمية التقديرية",
    closing: "مع أطيب التحيات،",
    team: "فريق التصدير — AMAC Group",
  },
  fr: {
    subject: (ref) => `Nous avons bien reçu votre demande (${ref}) — AMAC Group`,
    greeting: (name) => `Bonjour ${name},`,
    body: "Merci d'avoir contacté AMAC Group. Nous avons bien reçu votre demande et notre équipe export vous répondra dans les plus brefs délais.",
    refLabel: "Numéro de référence",
    productLabel: "Produit",
    volumeLabel: "Volume estimé",
    closing: "Cordialement,",
    team: "L'équipe Export AMAC Group",
  },
  de: {
    subject: (ref) => `Wir haben Ihre Anfrage erhalten (${ref}) — AMAC Group`,
    greeting: (name) => `Guten Tag ${name},`,
    body: "vielen Dank für Ihre Kontaktaufnahme mit AMAC Group. Wir haben Ihre Anfrage erhalten und unser Exportteam wird sich schnellstmöglich bei Ihnen melden.",
    refLabel: "Referenznummer",
    productLabel: "Produkt",
    volumeLabel: "Geschätztes Volumen",
    closing: "Mit freundlichen Grüßen,",
    team: "AMAC Group Export-Team",
  },
  it: {
    subject: (ref) => `Abbiamo ricevuto la tua richiesta (${ref}) — AMAC Group`,
    greeting: (name) => `Gentile ${name},`,
    body: "grazie per aver contattato AMAC Group. Abbiamo ricevuto la tua richiesta e il nostro team export ti risponderà al più presto.",
    refLabel: "Numero di riferimento",
    productLabel: "Prodotto",
    volumeLabel: "Quantità stimata",
    closing: "Cordiali saluti,",
    team: "Team Export AMAC Group",
  },
  ru: {
    subject: (ref) => `Мы получили ваш запрос (${ref}) — AMAC Group`,
    greeting: (name) => `Здравствуйте, ${name}!`,
    body: "Благодарим за обращение в AMAC Group. Мы получили ваш запрос, и наша экспортная команда свяжется с вами в ближайшее время.",
    refLabel: "Номер заявки",
    productLabel: "Продукт",
    volumeLabel: "Ориентировочный объём",
    closing: "С уважением,",
    team: "Команда экспорта AMAC Group",
  },
  zh: {
    subject: (ref) => `我们已收到您的询价申请 (${ref}) — AMAC Group`,
    greeting: (name) => `您好 ${name}，`,
    body: "感谢您联系 AMAC Group。我们已收到您的询价请求，我们的出口团队将尽快与您取得联系。",
    refLabel: "咨询编号",
    productLabel: "产品",
    volumeLabel: "预计采购量",
    closing: "此致敬礼，",
    team: "AMAC Group 出口团队",
  },
};

export async function sendQuoteNotificationEmail(quote: ClientQuote, locale?: Locale) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = parseStrictEmail(process.env.QUOTE_RECEIVER_EMAIL || siteEmail) || siteEmail;
  const clientEmail = parseStrictEmail(quote.email);

  if (!host || !user || !pass || pass.includes("REPLACE_WITH")) {
    return { sent: false, reason: "SMTP credentials not configured" };
  }
  if (!clientEmail) {
    return { sent: false, reason: "Invalid recipient email address" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const safeRef = escapeHtml(quote.reference);
  const safeName = escapeHtml(quote.name);
  const safeCompany = escapeHtml(quote.company || "—");
  const safeEmail = escapeHtml(quote.email);
  const safeCountry = escapeHtml(quote.country || "—");
  const safeProduct = escapeHtml(quote.product || "—");
  const safeVolume = escapeHtml(quote.volume || "—");
  const safeDetails = quote.details ? escapeHtml(quote.details).replace(/\n/g, "<br/>") : "";

  const lang: Locale = locale && locale in clientReplyCopy ? locale : "en";
  const reply = clientReplyCopy[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";

  const results = await Promise.allSettled([
    transporter.sendMail({
      from: `"AMAC Group Website" <${user}>`,
      to,
      replyTo: { name: "", address: clientEmail },
      subject: `New Quote Request ${quote.reference} — ${quote.product || "General Enquiry"}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; color: #203b31;">
          <h2 style="margin-bottom: 8px;">New Client Quote Request (${safeRef})</h2>
          <p style="color: #55685b; margin-top: 0;">Submitted via AMAC Group website</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Name:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${safeName}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Company:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${safeCompany}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Email:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${safeEmail}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Country:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${safeCountry}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Product:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${safeProduct}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Volume:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${safeVolume}</td></tr>
          </table>
          ${safeDetails ? `<p><strong>Details:</strong><br/>${safeDetails}</p>` : ""}
        </div>
      `,
    }),
    transporter.sendMail({
      from: `"AMAC Group" <${user}>`,
      to: { name: "", address: clientEmail },
      replyTo: to,
      subject: reply.subject(quote.reference),
      attachments: [{
        filename: "amac-logo.png",
        path: path.join(process.cwd(), "public", "images", "amac-logo-email.png"),
        cid: "logo@amacgroup-eg.com",
        contentType: "image/png",
        contentDisposition: "inline",
      }],
      text: [reply.greeting(quote.name), reply.body, `${reply.refLabel}: ${quote.reference}`,
        quote.product && `${reply.productLabel}: ${quote.product}`,
        quote.volume && `${reply.volumeLabel}: ${quote.volume}`, reply.closing, reply.team].filter(Boolean).join("\n\n"),
      html: `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#edf1e9" style="font-family:Arial,sans-serif;color:#203b31">
          <tr><td align="center" style="padding:24px 12px">
            <table role="presentation" lang="${lang}" dir="${dir}" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:560px">
              <tr><td align="center" bgcolor="#143820" style="background-color:#143820;padding:28px 24px">
                <img src="cid:logo@amacgroup-eg.com" alt="AMAC Group" width="156" style="display:block;width:156px;max-width:100%;height:auto;border:0;color:#fdfff9;font-size:20px;font-weight:bold">
              </td></tr>
              <tr><td align="${dir === "rtl" ? "right" : "left"}" style="padding:18px 28px;font-size:16px;line-height:1.6">
          <p>${escapeHtml(reply.greeting(quote.name))}</p>
          <p>${escapeHtml(reply.body)}</p>
          <div style="margin: 18px 0; padding: 14px 16px; border: 1px solid #d0d9cc; border-radius: 10px; background: #f8faf6;">
            <p style="margin: 4px 0;"><strong>${escapeHtml(reply.refLabel)}:</strong> <span dir="ltr">${safeRef}</span></p>
            <p style="margin: 4px 0;"><strong>${escapeHtml(reply.productLabel)}:</strong> ${safeProduct}</p>
            ${quote.volume ? `<p style="margin: 4px 0;"><strong>${escapeHtml(reply.volumeLabel)}:</strong> ${safeVolume}</p>` : ""}
          </div>
          <p style="margin-top: 20px;">${escapeHtml(reply.closing)}<br/><strong>${escapeHtml(reply.team)}</strong></p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      `,
    }),
  ]);

  for (const res of results) {
    if (res.status === "rejected") {
      console.error("SMTP send error:", res.reason);
    }
  }

  return { sent: results.some((res) => res.status === "fulfilled") };
}
