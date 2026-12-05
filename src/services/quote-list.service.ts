"use client";

import { useEffect, useState } from "react";

export interface QuoteListItem {
  productId: string;
  cutId?: string;
  cutLabel?: string;
  packing?: string;
  volume?: string;
}

const STORAGE_KEY = "amac:quote-list";
const EVENT_NAME = "amac:quote-list-change";

function readStorage(): QuoteListItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage(items: QuoteListItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota/privacy mode errors
  }
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: items }));
}

export function isSameQuoteItem(a: QuoteListItem, b: QuoteListItem): boolean {
  return (
    a.productId === b.productId &&
    (a.cutId ?? "") === (b.cutId ?? "") &&
    (a.packing ?? "") === (b.packing ?? "")
  );
}

export function addToQuoteList(item: QuoteListItem): QuoteListItem[] {
  const current = readStorage();
  if (current.some((existing) => isSameQuoteItem(existing, item))) {
    return current;
  }
  const next = [...current, item];
  writeStorage(next);
  return next;
}

export function toggleInQuoteList(item: QuoteListItem): { items: QuoteListItem[]; added: boolean } {
  const current = readStorage();
  const exists = current.some((existing) => isSameQuoteItem(existing, item));
  const next = exists
    ? current.filter((existing) => !isSameQuoteItem(existing, item))
    : [...current, item];
  writeStorage(next);
  return { items: next, added: !exists };
}

export function removeFromQuoteList(productId: string, cutId?: string, packing?: string): QuoteListItem[] {
  const current = readStorage();
  const next = current.filter((item) => {
    if (item.productId !== productId) return true;
    if (cutId === undefined && packing === undefined) return false;
    const cutMatches = cutId === undefined || (item.cutId ?? "") === cutId;
    const packingMatches = packing === undefined || (item.packing ?? "") === packing;
    return !(cutMatches && packingMatches);
  });
  writeStorage(next);
  return next;
}

export function setQuoteList(items: QuoteListItem[]) {
  writeStorage(items);
}

export function clearQuoteList() {
  writeStorage([]);
}

export function useQuoteListState(): { items: QuoteListItem[]; ready: boolean } {
  const [items, setItems] = useState<QuoteListItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readStorage());
    setReady(true);

    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<QuoteListItem[]>).detail;
      setItems(Array.isArray(detail) ? detail : readStorage());
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setItems(readStorage());
    };

    window.addEventListener(EVENT_NAME, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return { items, ready };
}

export function useQuoteList(): QuoteListItem[] {
  return useQuoteListState().items;
}
