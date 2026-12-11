import type { ReactNode } from "react";
import { QuoteListBar } from "@/components/ui/QuoteListBar";
import { WebMcpTools } from "@/components/ui/WebMcpTools";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import type { Locale } from "@/types/locale";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/readex-pro/wght.css";
import "@fontsource-variable/onest/wght.css";
import "@/assets/styles/globals.css";

export function Document({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="161x161" />
      </head>
      <body suppressHydrationWarning>
        {children}
        <QuoteListBar locale={locale} />
        <WebMcpTools />
        <WhatsAppButton locale={locale} />
      </body>
    </html>
  );
}
