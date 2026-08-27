import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Lumiere Mining Limited in Kitwe, Zambia. Phone, email, address, banking details and an enquiry form.",
};

export default function ContactPage() {
  const { contact, banking } = site;
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    contact.mapQuery
  )}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title="Contact Details"
        intro="We'd love to hear from you. Reach out for quotes, product enquiries or partnership opportunities."
        image="/images/cement-truck.jpg"
      />

      <section className="py-20">
        <div className="container-lm grid gap-12 lg:grid-cols-2">
          {/* Details column */}
          <div>
            <SectionHeading eyebrow="Reach us" title="Talk to Lumiere" />

            <div className="mt-8 space-y-6">
              <ContactRow label="Phone">
                {contact.phones.map((p) => (
                  <a
                    key={p}
                    href={`tel:${p.replace(/\s+/g, "")}`}
                    className="block hover:text-petrol"
                  >
                    {p}
                  </a>
                ))}
              </ContactRow>

              <ContactRow label="Email">
                <a href={`mailto:${contact.email}`} className="hover:text-petrol">
                  {contact.email}
                </a>
              </ContactRow>

              <ContactRow label="Location">
                {contact.address.plot}
                <br />
                {contact.address.area}, {contact.address.city}
                <br />
                {contact.address.country}
              </ContactRow>
            </div>

            {/* Banking details */}
            <div className="mt-10 rounded-xl border-l-4 border-gold bg-slate-50 p-6">
              <h3 className="font-display text-lg font-bold uppercase text-charcoal">
                Company Bankers
              </h3>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                <dt className="font-semibold text-charcoal/60">Bank</dt>
                <dd className="text-charcoal">{banking.bank}</dd>
                <dt className="font-semibold text-charcoal/60">Branch</dt>
                <dd className="text-charcoal">{banking.branch}</dd>
                <dt className="font-semibold text-charcoal/60">Account No.</dt>
                <dd className="text-charcoal">{banking.accountNumber}</dd>
                <dt className="font-semibold text-charcoal/60">Swift Code</dt>
                <dd className="text-charcoal">{banking.swiftCode}</dd>
              </dl>
            </div>
          </div>

          {/* Form column */}
          <div className="rounded-xl border border-black/5 bg-white p-6 shadow-card sm:p-8">
            <SectionHeading eyebrow="Enquiry" title="Send a Message" />
            <p className="mt-3 text-sm text-charcoal/70">
              {site.vendingNote}
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Map */}
      <section aria-label="Map" className="h-[420px] w-full">
        <iframe
          title={`Map of ${site.name}`}
          src={mapSrc}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  );
}

function ContactRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-petrol/10 text-petrol">
        <Dot />
      </span>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-charcoal/50">
          {label}
        </p>
        <div className="mt-1 font-medium text-charcoal">{children}</div>
      </div>
    </div>
  );
}

function Dot() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}
