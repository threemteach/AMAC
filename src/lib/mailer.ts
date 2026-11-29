import nodemailer from "nodemailer";
import type { ClientQuote } from "@/types/quote";

export async function sendQuoteNotificationEmail(quote: ClientQuote) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.QUOTE_RECEIVER_EMAIL || user;

  if (!host || !user || !pass || pass.includes("REPLACE_WITH")) {
    return { sent: false, reason: "SMTP credentials not configured" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"AMAC Group Website" <${user}>`,
    to,
    replyTo: quote.email,
    subject: `New Quote Request ${quote.reference} — ${quote.product || "General Enquiry"}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; color: #203b31;">
        <h2 style="margin-bottom: 8px;">New Client Quote Request (${quote.reference})</h2>
        <p style="color: #55685b; margin-top: 0;">Submitted via AMAC Group website</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Name:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${quote.name}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Company:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${quote.company || "—"}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Email:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${quote.email}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Country:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${quote.country || "—"}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Product:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${quote.product || "—"}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;"><strong>Volume:</strong></td><td style="padding: 8px; border-bottom: 1px solid #d0d9cc;">${quote.volume || "—"}</td></tr>
        </table>
        ${quote.details ? `<p><strong>Details:</strong><br/>${quote.details.replace(/\n/g, "<br/>")}</p>` : ""}
      </div>
    `,
  });

  return { sent: true };
}
