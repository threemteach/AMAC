import { notFound } from "next/navigation";
import { getContactMetadata } from "@/config/metadata";
import { allAdditionalLocales, readEnquiryKind } from "@/i18n/config";
import { ContactPage } from "@/pages-ui/ContactPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return allAdditionalLocales.map((lang) => ({ lang }));
}

async function getLocale(params: PageProps<"/[lang]/contact">["params"]) {
  const { lang } = await params;
  const locale = allAdditionalLocales.find((candidate) => candidate === lang);
  if (!locale) notFound();
  return locale;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  return getContactMetadata(await getLocale(params));
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/contact">) {
  const [locale, query] = await Promise.all([getLocale(params), searchParams]);
  return (
    <ContactPage
      locale={locale}
      kind={readEnquiryKind(query.type)}
      productId={typeof query.product === "string" ? query.product : undefined}
    />
  );
}
