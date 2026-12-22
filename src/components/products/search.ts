// Catalogue search: every word typed must start a word in the item (or in the
// name of the group it belongs to). Runs in the browser over ~140 items.

import type { Catalogue, ProductCategory } from "@/lib/types";

export interface Entry {
  key: string;
  item: string;
  source: string;
  icon: string;
  /** Set when the item belongs to a division, so the result can open its panel. */
  divisionId?: string;
}

// "And more…" closes some lists; it is a note rather than a product.
export const isMoreNote = (item: string) => /^and (many )?more/i.test(item);

export function buildIndex(
  categories: ProductCategory[],
  catalogue: Catalogue
): Entry[] {
  const fromDivisions = categories.flatMap((c) =>
    c.items
      .filter((item) => !isMoreNote(item))
      .map((item) => ({
        key: `${c.id}:${item}`,
        item,
        source: c.name,
        icon: c.icon,
        divisionId: c.id,
      }))
  );
  const fromGroups = catalogue.groups.flatMap((g) =>
    g.items.map((item) => ({
      key: `${g.id}:${item}`,
      item,
      source: g.name,
      icon: g.icon,
    }))
  );
  return [...fromDivisions, ...fromGroups];
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const singular = (w: string) =>
  w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;

/** One matcher per word typed, or null when nothing usable was typed. */
export function toMatchers(
  query: string,
  aliases: Record<string, string>
): RegExp[] | null {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu);
  if (!words) return null;
  return words.map((raw) => {
    const word = singular(raw);
    const options = [word, aliases[word]].filter(Boolean).map(escape);
    return new RegExp(`(?<![\\p{L}\\p{N}])(?:${options.join("|")})`, "iu");
  });
}

export function search(index: Entry[], matchers: RegExp[]): Entry[] {
  const direct: Entry[] = [];
  const bySource: Entry[] = [];
  for (const entry of index) {
    if (matchers.every((m) => m.test(entry.item))) direct.push(entry);
    else if (matchers.every((m) => m.test(`${entry.item} ${entry.source}`)))
      bySource.push(entry);
  }
  return [...direct, ...bySource];
}
