import type { ClientQuote, CreateQuoteInput } from "@/types/quote";

export async function submitQuote(input: CreateQuoteInput): Promise<ClientQuote> {
  const response = await fetch("/api/quotes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await response.json().catch(() => null) as { quote?: ClientQuote; error?: string } | null;
  if (!response.ok || !data?.quote) {
    throw new Error(data?.error || "Failed to submit request.");
  }
  return data.quote;
}
