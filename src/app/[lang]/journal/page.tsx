import { notFound } from "next/navigation";
import { getJournalMetadata } from "@/config/metadata";
import { allAdditionalLocales } from "@/i18n/config";
import { JournalPage } from "@/pages-ui/JournalPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return allAdditionalLocales.map((lang) => ({ lang }));
}

async function getLocale(params: PageProps<"/[lang]/journal">["params"]) {
  const { lang } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return locale;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/journal">) {
  return getJournalMetadata(await getLocale(params));
}

export default async function Page({ params }: PageProps<"/[lang]/journal">) {
  return <JournalPage locale={await getLocale(params)} />;
}
