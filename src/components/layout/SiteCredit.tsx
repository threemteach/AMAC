import type { Locale } from "@/i18n/config";
import { creditLabels, siteCredit } from "@/data/site";

export function SiteCredit({ className, locale }: { className: string; locale: Locale }) {
  return (
    <p className={className}>
      {creditLabels[locale]}{" "}
      <a dir="ltr" href={siteCredit.href} target="_blank" rel="noopener noreferrer">{siteCredit.name}</a>
    </p>
  );
}
