import { NextResponse } from "next/server";
import { sendQuoteNotificationEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { ClientQuote, CreateQuoteInput } from "@/types/quote";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanField(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function generateReference(): string {
  return "AMAC-" + Math.floor(100000 + Math.random() * 900000);
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`quotes:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes before sending another enquiry." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    let body: Partial<CreateQuoteInput>;
    try {
      const parsedBody = (await request.json()) as unknown;
      if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
        return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
      }
      body = parsedBody as Partial<CreateQuoteInput>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }
    const name = cleanField(body.name, 180);
    const email = cleanField(body.email, 180);
    const company = cleanField(body.company, 180);
    const country = cleanField(body.country, 180);
    const rawProduct = cleanField(body.product, 180);
    const volume = cleanField(body.volume, 180);
    const details = cleanField(body.details, 2000);
    const enquiryType = body.enquiryType;

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please enter a valid work email address." }, { status: 400 });
    }
    if (enquiryType === "product" && !rawProduct) {
      return NextResponse.json({ error: "Please select a product." }, { status: 400 });
    }

    const product =
      enquiryType === "export"
        ? (rawProduct ? `${rawProduct} [Export]` : "Export Program Enquiry").slice(0, 180)
        : enquiryType === "general"
          ? rawProduct || "General Enquiry"
          : rawProduct;

    let created = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        created = await prisma.clientQuote.create({
          data: {
            reference: generateReference(),
            name,
            company,
            email,
            country,
            product,
            volume,
            details,
            status: "new",
            notes: "",
          },
        });
        break;
      } catch (err: unknown) {
        const isUniqueConflict =
          typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2002";
        if (!isUniqueConflict || attempt === 2) throw err;
      }
    }

    if (!created) {
      return NextResponse.json({ error: "Failed to save quote." }, { status: 500 });
    }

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

    void sendQuoteNotificationEmail(quote, body.locale).catch((mailError) => {
      console.error("SMTP notification error:", mailError);
    });

    return NextResponse.json({ success: true, quote }, { status: 201 });
  } catch (error) {
    console.error("Quote POST error:", error);
    return NextResponse.json({ error: "Failed to save quote." }, { status: 500 });
  }
}
