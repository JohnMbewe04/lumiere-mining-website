"use client";

import { useRef, useState, type FormEvent } from "react";
import { Check, Copy, X } from "@phosphor-icons/react";
import { products, site } from "@/lib/content";
import { useEnquiry } from "@/lib/enquiry";

type Status = "idle" | "submitting" | "sent" | "draft" | "error";

const control =
  "w-full rounded-lg border border-charcoal/60 bg-white px-3 text-base font-normal text-charcoal outline-none placeholder:text-charcoal/60 focus:border-petrol focus:ring-2 focus:ring-petrol/30";

// Two ways to send, set in content/site.json:
//  - form.endpoint filled in (e.g. a Formspree URL): the message is posted
//    there and we say thank you only once it has been accepted.
//  - form.endpoint empty: the visitor's own email app opens with the message
//    written. The site cannot know whether they pressed Send, so it says so,
//    and keeps everything they typed.
export function ContactForm() {
  const { items, toggle, clear } = useEnquiry();
  const [status, setStatus] = useState<Status>("idle");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const noteRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const fields = {
      name: get("name"),
      email: get("email"),
      phone: get("phone"),
      company: get("company"),
      interest: get("interest"),
      items: items.join("; "),
      message: get("message"),
    };
    const text = [
      `Name: ${fields.name}`,
      `Email: ${fields.email}`,
      fields.phone && `Phone: ${fields.phone}`,
      fields.company && `Company: ${fields.company}`,
      fields.interest && `Area of interest: ${fields.interest}`,
      items.length && `\nItems:\n${items.map((i) => `- ${i}`).join("\n")}`,
      fields.message && `\n${fields.message}`,
    ]
      .filter(Boolean)
      .join("\n");

    const endpoint = site.form.endpoint?.trim();
    if (!endpoint) {
      const subject = `Website enquiry - ${fields.interest || fields.company || fields.name}`;
      window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      setDraft(text);
      setCopied(false);
      setStatus("draft");
      requestAnimationFrame(() => noteRef.current?.focus());
      return;
    }

    try {
      setStatus("submitting");
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!res.ok) throw new Error(`Form endpoint: ${res.status}`);
      form.reset();
      clear();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
    requestAnimationFrame(() => noteRef.current?.focus());
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {items.length > 0 && (
        <fieldset className="rounded-xl bg-petrol/[0.07] p-4 sm:col-span-2">
          <legend className="sr-only">Items in your enquiry</legend>
          <p className="text-sm font-semibold text-charcoal" aria-hidden="true">
            Items in your enquiry
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {items.map((item) => (
              <li key={item} className="flex items-center rounded-lg bg-white pl-3 text-sm text-charcoal">
                <span className="py-2">{item}</span>
                <button
                  type="button"
                  onClick={() => toggle(item)}
                  aria-label={`Remove ${item}`}
                  className="grid h-11 w-11 shrink-0 place-items-center text-charcoal/70 hover:text-petrol"
                >
                  <X size={16} weight="bold" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      <Field label="Full name" name="name" autoComplete="name" required />
      <Field label="Email address" name="email" type="email" autoComplete="email" required />
      <Field label="Phone number" name="phone" type="tel" autoComplete="tel" />
      <Field label="Company" name="company" autoComplete="organization" />

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-charcoal sm:col-span-2">
        Area of interest
        <select name="interest" defaultValue="" className={`${control} h-12`}>
          <option value="">Not sure yet</option>
          {products.categories.map((c) => (
            <option key={c.id}>{c.name}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-semibold text-charcoal sm:col-span-2">
        <span>
          Your message {items.length === 0 && <Star />}
        </span>
        <textarea
          name="message"
          rows={5}
          required={items.length === 0}
          className={`${control} py-2.5`}
          placeholder="Tell us what you need, with quantities if you know them."
        />
      </label>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="min-h-12 w-full rounded-full bg-petrol px-7 font-bold text-white transition-colors hover:bg-petrol-dark disabled:opacity-60 sm:w-auto"
        >
          {status === "submitting" ? "Sending" : site.form.endpoint ? "Send enquiry" : "Write the email"}
        </button>
        {!site.form.endpoint && (
          <p className="mt-2 text-sm text-charcoal/75">Opens your email app with everything filled in.</p>
        )}
      </div>

      <div ref={noteRef} tabIndex={-1} role="status" className="outline-none sm:col-span-2">
        {status === "sent" && (
          <Note title="Enquiry sent">Thank you. We have your message and will reply by email or phone.</Note>
        )}
        {status === "error" && (
          <Note title="That did not send">
            Nothing you typed was lost. Try again, or email{" "}
            <a className="font-semibold text-petrol underline" href={`mailto:${site.contact.email}`}>
              {site.contact.email}
            </a>
            .
          </Note>
        )}
        {status === "draft" && (
          <Note title="Press Send in your email app">
            Your enquiry is not sent until you do. If no email opened, copy the message and send it to{" "}
            <strong className="break-all">{site.contact.email}</strong>, or call{" "}
            <a className="whitespace-nowrap font-semibold text-petrol underline" href={`tel:${site.contact.phones[0].replace(/\s+/g, "")}`}>
              {site.contact.phones[0]}
            </a>
            .
            <button
              type="button"
              onClick={() =>
                navigator.clipboard
                  .writeText(draft)
                  .then(() => setCopied(true))
                  .catch(() => setCopied(false))
              }
              className="mt-3 flex min-h-11 items-center gap-2 rounded-full border border-petrol px-5 text-sm font-bold text-petrol hover:bg-petrol hover:text-white"
            >
              {copied ? <Check size={16} weight="bold" aria-hidden="true" /> : <Copy size={16} weight="bold" aria-hidden="true" />}
              {copied ? "Message copied" : "Copy message"}
            </button>
          </Note>
        )}
      </div>
    </form>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-l-4 border-gold bg-slate-100 p-5 text-charcoal/85">
      <p className="mb-1 font-display text-xl font-bold text-charcoal">{title}</p>
      {children}
    </div>
  );
}

const Star = () => (
  <span aria-hidden="true" className="text-petrol">
    *
  </span>
);

function Field({
  label,
  ...input
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-charcoal">
      <span>
        {label} {input.required && <Star />}
      </span>
      <input {...input} className={`${control} h-12`} />
    </label>
  );
}
