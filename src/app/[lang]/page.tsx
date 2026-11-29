import { notFound } from "next/navigation";
import { allAdditionalLocales } from "@/i18n/config";
import { HomePage } from "@/pages-ui/HomePage";

export function generateStaticParams() {
  return allAdditionalLocales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return <HomePage locale={locale} />;
}
