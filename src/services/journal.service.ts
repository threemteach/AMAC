import { getJournal } from "@/data/journal";
import type { Locale } from "@/i18n/config";

export function fetchJournal(locale: Locale) {
  // Replace with fetch('/api/journal?lang=' + locale) when backend is connected.
  return getJournal(locale);
}
