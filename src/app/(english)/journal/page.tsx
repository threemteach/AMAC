import { getJournalMetadata } from "@/config/metadata";
import { JournalPage } from "@/pages-ui/JournalPage";

export function generateMetadata() {
  return getJournalMetadata("en");
}

export default function Page() {
  return <JournalPage locale="en" />;
}
