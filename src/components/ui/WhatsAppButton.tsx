"use client";

import { usePathname } from "next/navigation";
import { siteWhatsAppDigits } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { useQuoteList } from "@/services/quote-list.service";
import styles from "./WhatsAppButton.module.css";

const labels: Record<Locale, { aria: string; greeting: string }> = {
  en: {
    aria: "Chat with AMAC Group on WhatsApp",
    greeting: "Hello AMAC Group, I would like to enquire about your frozen products.",
  },
  ar: {
    aria: "تواصل مع AMAC Group عبر واتساب",
    greeting: "أهلاً AMAC Group، أود الاستفسار عن منتجاتكم المجمدة.",
  },
  fr: {
    aria: "Contacter AMAC Group sur WhatsApp",
    greeting: "Bonjour AMAC Group, je souhaite obtenir des informations sur vos produits surgelés.",
  },
  de: {
    aria: "AMAC Group auf WhatsApp kontaktieren",
    greeting: "Hallo AMAC Group, ich möchte mich über Ihre Tiefkühlprodukte informieren.",
  },
  it: {
    aria: "Contatta AMAC Group su WhatsApp",
    greeting: "Salve AMAC Group, vorrei informazioni sui vostri prodotti surgelati.",
  },
  ru: {
    aria: "Написать в AMAC Group в WhatsApp",
    greeting: "Здравствуйте, AMAC Group! Хочу узнать подробнее о вашей замороженной продукции.",
  },
  es: {
    aria: "Contactar a AMAC Group por WhatsApp",
    greeting: "Hola AMAC Group, me gustaría consultar sobre sus productos congelados.",
  },
};

export function WhatsAppButton({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const quoteItems = useQuoteList();

  if (pathname?.startsWith("/admin")) return null;

  const hasQuoteBar = quoteItems.length > 0 && !pathname?.includes("/contact");
  const copy = labels[locale];
  const href = `https://wa.me/${siteWhatsAppDigits}?text=${encodeURIComponent(copy.greeting)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy.aria}
      title={copy.aria}
      className={styles.button}
      data-has-quote-bar={hasQuoteBar ? "true" : undefined}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.09-1.33a10 10 0 0 0 4.95 1.31h.01c5.52 0 10.01-4.49 10.01-10.02A10.01 10.01 0 0 0 12.04 2Zm5.82 14.23c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.25.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.12.66-.08.18-.2.76-.89.96-1.19.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.5.22.57.35.07.12.07.72-.17 1.4Z" />
      </svg>
    </a>
  );
}
