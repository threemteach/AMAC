import type { ClientQuote, QuoteStatus } from "@/types/quote";

const QUOTES_KEY = "amac_client_quotes_preview";

const SEED_QUOTES: ClientQuote[] = [
  {
    id: "q-seed-1",
    reference: "AMAC-482910",
    name: "Lukas Weber",
    company: "EuroFruits Import GmbH",
    email: "l.weber@eurofruits.de",
    country: "Germany",
    product: "Frozen Strawberries (Diced · 25 mm)",
    volume: "2 x 40ft Reefer Containers",
    details: "Weekly shipments starting December. Looking for 10kg bulk cartons with GlobalG.A.P. certificate.",
    status: "new",
    createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
  {
    id: "q-seed-2",
    reference: "AMAC-319405",
    name: "Tariq Al-Mansoor",
    company: "Gulf Fresh Foodstuff LLC",
    email: "tariq@gulffresh.ae",
    country: "United Arab Emirates",
    product: "Frozen Broccoli",
    volume: "1 x 40ft Reefer Container",
    details: "CIF Jebel Ali Port. Please share current seasonal pricing and carton specifications.",
    status: "contacted",
    createdAt: new Date(Date.now() - 3600 * 1000 * 28).toISOString(),
  },
];

export function getQuotes(): ClientQuote[] {
  if (typeof window === "undefined") return SEED_QUOTES;
  try {
    const raw = window.localStorage.getItem(QUOTES_KEY);
    if (!raw) {
      window.localStorage.setItem(QUOTES_KEY, JSON.stringify(SEED_QUOTES));
      return SEED_QUOTES;
    }
    return JSON.parse(raw) as ClientQuote[];
  } catch {
    return SEED_QUOTES;
  }
}

function saveQuotes(quotes: ClientQuote[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function createQuote(input: Omit<ClientQuote, "id" | "reference" | "status" | "createdAt">): ClientQuote {
  const quote: ClientQuote = {
    ...input,
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    reference: "AMAC-" + Math.floor(100000 + Math.random() * 900000),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  const current = getQuotes();
  saveQuotes([quote, ...current]);
  return quote;
}

export function updateQuoteStatus(id: string, status: QuoteStatus): ClientQuote[] {
  const next = getQuotes().map((item) => (item.id === id ? { ...item, status } : item));
  saveQuotes(next);
  return next;
}

export function updateQuoteNotes(id: string, notes: string): ClientQuote[] {
  const next = getQuotes().map((item) => (item.id === id ? { ...item, notes } : item));
  saveQuotes(next);
  return next;
}

export function deleteQuote(id: string): ClientQuote[] {
  const next = getQuotes().filter((item) => item.id !== id);
  saveQuotes(next);
  return next;
}

export async function submitQuote(input: Omit<ClientQuote, "id" | "reference" | "status" | "createdAt">): Promise<ClientQuote> {
  try {
    const response = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (response.ok) {
      const data = await response.json();
      if (data.quote) return data.quote as ClientQuote;
    }
  } catch {
    // Fall back to local preview store when DB is not yet connected
  }
  return createQuote(input);
}
