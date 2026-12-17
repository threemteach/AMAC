import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { StructuredData } from "@/components/ui/StructuredData";
import { generalEnquiryPlaceholder, getContactCopy } from "@/data/contact";
import { getBaseHomeContent } from "@/data/home-localized";
import { enquiryText } from "@/data/product-details";
import { seoCopy } from "@/data/seo";
import { getFooterContent } from "@/data/site";
import { bricolage } from "@/features/home/home-fonts";
import styles from "@/features/contact/contact.module.css";
import { ContactEnquiry } from "@/features/contact/contact-enquiry";
import { ContactBanner } from "@/features/home/contact-banner";
import { contactPath, enquiryPath, type EnquiryKind, type Locale } from "@/i18n/config";
import { breadcrumbNode, webPageNode } from "@/lib/structured-data";
import { contentText, enquiryRecipient, getCms } from "@/services/content.service";
import { fetchCatalog, fetchProductDetails } from "@/services/products.service";

export function ContactPage({ locale, kind, productId }: { locale: Locale; kind: EnquiryKind; productId?: string }) {
  const copy = getContactCopy(locale);
  const footer = getFooterContent(locale);
  const city = contentText(getCms()?.copy.footerLocation, locale, footer.location);
  const [generalLabel, exportLabel] = footer.contacts;
  const kindLabels = { general: generalLabel, export: exportLabel, product: copy.formTitle };
  const recipient = enquiryRecipient(kind);
  const catalog = fetchCatalog(locale);
  const catalogProducts = catalog.products;
  const productOptions = catalogProducts.map((item) => {
    const details = fetchProductDetails(locale, item.id);
    const packings = details?.extraSpecs.packagingOptions
      .split(/[·•|\n]/)
      .map((entry) => entry.trim())
      .filter(Boolean) ?? [];
    return {
      id: item.id,
      title: item.title,
      category: item.category,
      categoryLabel: catalog.categories.find((c) => c.id === item.category)?.title ?? item.category,
      image: item.image,
      cuts: details?.cuts.map((c) => ({ id: c.id, label: c.label })) ?? [],
      packings,
    };
  });
  const initialProduct = productId
    ? catalogProducts.find((entry) => entry.id === productId || entry.title === productId)?.title
    : undefined;
  const channels = [
    { icon: "location", title: copy.location, lines: [city, copy.address] },
    { icon: "email", title: copy.email, lines: [] },
    { icon: "phone", title: copy.phone, lines: [copy.phoneNote] },
  ];

  const [homeLabel, , , , contactLabel] = getBaseHomeContent(locale).header.navigation;
  const [seoTitle, seoDescription] = seoCopy[locale].contact;

  return (
    <>
      <StructuredData data={{ "@graph": [
        webPageNode({ locale, path: contactPath(locale), title: seoTitle, description: seoDescription, type: "ContactPage" }),
        breadcrumbNode(locale, homeLabel, [{ name: contactLabel, path: contactPath(locale) }]),
      ] }} />
      <SiteHeader locale={locale} view="contact" enquiryKind={kind} />
      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="contact-title">
          <p className={styles.eyebrow}>AMAC GROUP</p>
          <h1 id="contact-title" className={locale === "en" ? bricolage.className : undefined} data-reveal>{copy.title}</h1>
          <p className={styles.intro} data-reveal>{copy.intro}</p>
        </section>

        <div className={styles.layout}>
          <section className={styles.details} aria-labelledby="conversation-title" data-reveal>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h2 id="conversation-title">{copy.heading.map((line) => <span key={line}>{line}{" "}</span>)}</h2>
            <ul data-text-links className={styles.channels}>
              {channels.map(({ icon, title, lines }) => (
                <li key={icon}>
                  <span className={styles.icon}>
                    <Image src={"/images/contact/" + icon + ".svg"} width={30} height={30} alt="" unoptimized />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    {lines.map((line) => <p key={line}>{line}</p>)}
                    {icon === "email" && (
                      <>
                        <p><Link href={enquiryPath(locale, "general")}>{generalLabel}</Link></p>
                        <p><Link href={enquiryPath(locale, "product")}>{exportLabel}</Link></p>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <ContactEnquiry
            key={kind}
            locale={locale}
            kind={kind}
            kindLabels={kindLabels}
            recipient={recipient}
            generalPlaceholder={generalEnquiryPlaceholder[locale]}
            copy={copy}
            products={productOptions}
            initialProduct={initialProduct}
            dialogLabels={enquiryText[locale]}
          />
        </div>

        <section className={styles.location} aria-labelledby="location-title">
          <div data-reveal>
            <p>{copy.location}</p>
            <h2 id="location-title">{city}</h2>
            <p>{copy.locationDescription}</p>
          </div>
        </section>

        <ContactBanner locale={locale} />
      </main>
      <SiteFooter locale={locale} />
      <MotionReveal />
    </>
  );
}
