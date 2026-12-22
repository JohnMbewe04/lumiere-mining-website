"use client";

import { useSyncExternalStore } from "react";

// The visitor's enquiry list: items picked anywhere on the site, kept in
// their own browser and added to the message on the Contact page.

const KEY = "lumiere-enquiry";
const EMPTY: string[] = [];
let items: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
  if (items) return items;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    items = Array.isArray(saved) ? saved.filter((x) => typeof x === "string") : [];
  } catch {
    items = [];
  }
  return items;
}

function write(next: string[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing: the list still works until the tab closes.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    items = null;
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useEnquiry() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items: list,
    has: (item: string) => list.includes(item),
    toggle: (item: string) =>
      write(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]),
    add: (more: string[]) => write([...new Set([...list, ...more])]),
    clear: () => write([]),
  };
}
