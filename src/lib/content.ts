// Single import point for all site content.
// Components import typed data from here instead of reaching into /content
// directly - so if the storage format ever changes, only this file updates.

import siteJson from "@content/site.json";
import aboutJson from "@content/about.json";
import teamJson from "@content/team.json";
import productsJson from "@content/products.json";
import modelsJson from "@content/models.json";

import type {
  SiteContent,
  AboutContent,
  TeamMember,
  ProductsContent,
  ModelsContent,
} from "./types";

export const site = siteJson as SiteContent;
export const about = aboutJson as AboutContent;
export const team = teamJson as TeamMember[];
export const products = productsJson as ProductsContent;
export const models = modelsJson as ModelsContent;

// Convenience helper used by the page metadata and footer.
export const formatAddress = (): string => {
  const a = site.contact.address;
  return `${a.plot}, ${a.area}, ${a.city} - ${a.country}`;
};
