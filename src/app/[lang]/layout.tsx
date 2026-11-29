import { notFound } from "next/navigation";
import { Document } from "@/components/layout/Document";
import { getHomeMetadata } from "@/config/metadata";
import { allAdditionalLocales } from "@/i18n/config";
import { ensureCmsLoaded } from "@/lib/cms-server";

export const dynamic = "force-dynamic";

async function getLocale(params: LayoutProps<"/[lang]">["params"]) {
  const { lang } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return locale;
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">) {
  await ensureCmsLoaded();
  return getHomeMetadata(await getLocale(params));
}

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  await ensureCmsLoaded();
  return <Document locale={await getLocale(params)}>{children}</Document>;
}
