import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.clientQuote.findMany({ orderBy: { createdAt: "desc" } });
  const quotes = rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));
  return NextResponse.json({ quotes });
}

export async function PATCH(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as { id?: string; status?: string; notes?: string };
  if (!body.id) return NextResponse.json({ error: "Quote ID required" }, { status: 400 });

  const data: { status?: string; notes?: string } = {};
  if (body.status && ["new", "contacted", "closed"].includes(body.status)) {
    data.status = body.status;
  }
  if (typeof body.notes === "string") {
    data.notes = body.notes;
  }

  const updated = await prisma.clientQuote.update({ where: { id: body.id }, data });
  return NextResponse.json({ quote: { ...updated, createdAt: updated.createdAt.toISOString() } });
}

export async function DELETE(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Quote ID required" }, { status: 400 });

  await prisma.clientQuote.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
