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
  /** Optional portrait, e.g. "/images/team/name.jpg". */
  photo?: string;
  highlight: { value: string; label: string };
  background: { label: string; items: string[] };
  bio: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  icon: string;
  image: string;
  /** Optional short silent clip for the division's tile. */
  video?: string;
  /** Optional second photo shown inside the division's panel. */
  detailImage?: string;
  tagline: string;
  description: string;
  items: string[];
}

export interface CatalogueGroup {
  id: string;
  name: string;
  icon: string;
  items: string[];
}

export interface Catalogue {
  /** Example searches offered under the search box. */
  suggestions: string[];
  /** Alternative words, e.g. { "tire": "tyre" }. */
  searchAliases: Record<string, string>;
  groups: CatalogueGroup[];
}

export interface ProductsContent {
  note?: string;
  categories: ProductCategory[];
  catalogue: Catalogue;
}

export interface ModelItem {
  id: string;
  name: string;
  body?: string;
}

export interface MachineItem extends ModelItem {
  /** Only for machines that come apart. */
  open?: { button: string; body: string };
  labels: { id: string; name: string }[];
}

export interface ModelsContent {
  miner: { title: string; intro: string; summary: string; items: ModelItem[]; toolsTitle: string; tools: ModelItem[] };
  equipment: { title: string; intro: string; note: string; machines: MachineItem[] };
}
