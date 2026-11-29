import { getAboutMetadata } from "@/config/metadata";
import { AboutPage } from "@/pages-ui/AboutPage";

export function generateMetadata() {
  return getAboutMetadata("en");
}

export default function Page() {
  return <AboutPage locale="en" />;
}
