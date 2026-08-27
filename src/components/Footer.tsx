import Link from "next/link";
import { Logo } from "./Logo";
import { site } from "@/lib/content";

export function Footer() {
  const { contact } = site;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal-dark text-white/80">
      <div className="mx-auto grid max-w-content gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="text-white">
            <Logo />
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
            {site.subBrand}. A proudly female-owned Zambian company supplying and
            servicing the mining, engineering and construction sectors.
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-gold">
            Explore
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-gold">
            Contact
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {contact.phones.map((p) => (
              <li key={p}>
                <a href={`tel:${p.replace(/\s+/g, "")}`} className="hover:text-gold">
                  {p}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${contact.email}`} className="hover:text-gold">
                {contact.email}
              </a>
            </li>
            <li className="pt-1 text-white/70">
              {contact.address.plot}, {contact.address.area},<br />
              {contact.address.city} - {contact.address.country}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-content flex-col gap-2 px-4 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <p className="uppercase tracking-widest">{site.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
