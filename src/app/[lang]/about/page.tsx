import { notFound } from "next/navigation";
import { getAboutMetadata } from "@/config/metadata";
import { allAdditionalLocales } from "@/i18n/config";
import { AboutPage } from "@/pages-ui/AboutPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return allAdditionalLocales.map((lang) => ({ lang }));
}

async function getLocale(params: PageProps<"/[lang]/about">["params"]) {
  const { lang } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return locale;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  return getAboutMetadata(await getLocale(params));
}

export default async function Page({ params }: PageProps<"/[lang]/about">) {
  return <AboutPage locale={await getLocale(params)} />;
}
