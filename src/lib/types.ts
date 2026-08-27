// Shared content types. These describe the shape of the JSON files in /content
// so the whole site stays type-safe even though the copy lives outside the code.

export interface Address {
  plot: string;
  area: string;
  city: string;
  country: string;
}

export interface Contact {
  phones: string[];
  email: string;
  address: Address;
  mapQuery: string;
}

export interface Banking {
  bank: string;
  branch: string;
  accountNumber: string;
  swiftCode: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteContent {
  name: string;
  shortName: string;
  tagline: string;
  subBrand: string;
  heroStatement: string;
  heroTagline: string;
  vendingNote: string;
  stats: Stat[];
  contact: Contact;
  banking: Banking;
  form: { comment?: string; endpoint: string };
  nav: NavItem[];
}

export interface ValueItem {
  title: string;
  description: string;
}

export interface AboutContent {
  intro: string;
  mission: string;
  vision: string;
  objectives: string[];
  whyChooseUs: { lead: string; body: string; closing: string };
  qualityPolicy: string;
  values: ValueItem[];
}

export interface TeamMember {
  name: string;
  qualification: string;
  role: string;
  bio: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  icon: string;
  image: string;
  tagline: string;
  description: string;
  items: string[];
}

export interface SupplyList {
  title: string;
  intro: string;
  items: string[];
}

export interface ProductsContent {
  note?: string;
  categories: ProductCategory[];
  supplies: {
    trading: SupplyList;
    services: SupplyList;
    instrumentation: SupplyList;
  };
}
