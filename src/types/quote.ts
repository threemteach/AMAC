import type { EnquiryKind, Locale } from "@/i18n/config";

export type QuoteStatus = "new" | "read" | "contacted" | "closed";

export interface ClientQuote {
  id: string;
  reference: string;
  name: string;
  company: string;
  email: string;
  country: string;
  product: string;
  volume: string;
  details: string;
  status: QuoteStatus;
  createdAt: string;
  notes?: string;
}

export interface CreateQuoteInput {
  name: string;
  company: string;
  email: string;
  country: string;
  product: string;
  volume: string;
  details: string;
  enquiryType?: EnquiryKind;
  locale?: Locale;
}
