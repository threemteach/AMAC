import { NextResponse } from "next/server";
import { sendQuoteNotificationEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import type { ClientQuote } from "@/types/quote";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ClientQuote>;
    const name = (body.name || "").trim();
    const email = (body.email || "").trim();

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }

    const reference = "AMAC-" + Math.floor(100000 + Math.random() * 900000);
    const created = await prisma.clientQuote.create({
      data: {
        reference,
        name,
        company: (body.company || "").trim(),
        email,
        country: (body.country || "").trim(),
        product: (body.product || "").trim(),
        volume: (body.volume || "").trim(),
        details: (body.details || "").trim(),
        status: "new",
        notes: "",
      },
    });

    const quote: ClientQuote = {
      id: created.id,
      reference: created.reference,
      name: created.name,
      company: created.company,
      email: created.email,
      country: created.country,
      product: created.product,
      volume: created.volume,
      details: created.details,
      status: created.status as ClientQuote["status"],
      notes: created.notes,
      createdAt: created.createdAt.toISOString(),
    };

    void sendQuoteNotificationEmail(quote).catch((mailError) => {
      console.error("SMTP notification error:", mailError);
    });

    return NextResponse.json({ success: true, quote }, { status: 201 });
  } catch (error) {
    console.error("Quote POST error:", error);
    return NextResponse.json({ error: "Failed to save quote." }, { status: 500 });
  }
}
