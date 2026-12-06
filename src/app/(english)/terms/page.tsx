import { getTermsMetadata } from "@/config/metadata";
import { TermsPage } from "@/pages-ui/TermsPage";

export function generateMetadata() {
  return getTermsMetadata("en");
}

export default function Page() {
  return <TermsPage locale="en" />;
}
