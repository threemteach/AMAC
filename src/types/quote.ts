export type QuoteStatus = "new" | "contacted" | "closed";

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
