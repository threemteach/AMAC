import { notFound } from "next/navigation";
import { getTermsMetadata } from "@/config/metadata";
import { allAdditionalLocales } from "@/i18n/config";
import { TermsPage } from "@/pages-ui/TermsPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return allAdditionalLocales.map((lang) => ({ lang }));
}

async function getLocale(params: PageProps<"/[lang]/terms">["params"]) {
  const { lang } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return locale;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/terms">) {
  return getTermsMetadata(await getLocale(params));
}

export default async function Page({ params }: PageProps<"/[lang]/terms">) {
  return <TermsPage locale={await getLocale(params)} />;
}
