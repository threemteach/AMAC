import type { ReactNode } from "react";
import { Document } from "@/components/layout/Document";
import { getHomeMetadata } from "@/config/metadata";
import { ensureCmsLoaded } from "@/lib/cms-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  await ensureCmsLoaded();
  return getHomeMetadata("en");
}

export default async function Layout({ children }: { children: ReactNode }) {
  await ensureCmsLoaded();
  return <Document locale="en">{children}</Document>;
}
