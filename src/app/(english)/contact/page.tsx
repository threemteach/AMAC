import { getContactMetadata } from "@/config/metadata";
import { readEnquiryKind } from "@/i18n/config";
import { ContactPage } from "@/pages-ui/ContactPage";

export function generateMetadata() {
  return getContactMetadata("en");
}

export default async function Page({ searchParams }: PageProps<"/contact">) {
  const query = await searchParams;
  return (
    <ContactPage
      locale="en"
      kind={readEnquiryKind(query.type)}
      productId={typeof query.product === "string" ? query.product : undefined}
    />
  );
}
