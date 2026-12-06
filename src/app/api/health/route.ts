import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  let dbStatus = "disconnected";
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "connected";
  } catch {
    dbStatus = "disconnected";
  }

  return NextResponse.json({
    status: "ok",
    service: "AMAC Group API",
    nodeVersion: process.version,
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
