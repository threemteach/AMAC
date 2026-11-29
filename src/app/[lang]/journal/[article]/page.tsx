import { notFound } from "next/navigation";
import { getJournalMetadata } from "@/config/metadata";
import { allAdditionalLocales, journalIds } from "@/i18n/config";
import { JournalPage } from "@/pages-ui/JournalPage";

export function generateStaticParams() {
  return allAdditionalLocales.flatMap((lang) => journalIds.map((article) => ({ lang, article })));
}

async function getRoute(params: PageProps<"/[lang]/journal/[article]">["params"]) {
  const { lang, article } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return { locale, id: article };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/journal/[article]">) {
  const { locale, id } = await getRoute(params);
  return getJournalMetadata(locale, id);
}

export default async function Page({ params }: PageProps<"/[lang]/journal/[article]">) {
  const route = await getRoute(params);
  return <JournalPage {...route} />;
}
