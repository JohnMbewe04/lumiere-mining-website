"use client";

import { useState, FormEvent } from "react";
import { site } from "@/lib/content";

type Status = "idle" | "submitting" | "success" | "error";

// Lead-capture form. Works with zero backend:
//  - If site.json → form.endpoint is set (e.g. a Formspree URL), it POSTs there.
//  - Otherwise it falls back to opening the visitor's email client (mailto),
//    pre-filled with their message, so no lead is ever lost.
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const fields = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      company: String(data.get("company") || ""),
      interest: String(data.get("interest") || ""),
      message: String(data.get("message") || ""),
    };

    const endpoint = site.form.endpoint?.trim();

    // Fallback: no endpoint configured → compose an email via mailto.
    if (!endpoint) {
      const subject = encodeURIComponent(
        `Website enquiry - ${fields.interest || "General"}`
      );
      const body = encodeURIComponent(
        `Name: ${fields.name}\nEmail: ${fields.email}\nPhone: ${fields.phone}\nCompany: ${fields.company}\nInterest: ${fields.interest}\n\n${fields.message}`
      );
      window.location.href = `mailto:${site.contact.email}?subject=${subject}&body=${body}`;
      setStatus("success");
      form.reset();
      return;
    }

    try {
      setStatus("submitting");
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border border-petrol/20 bg-petrol/5 p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-petrol text-white">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="font-display text-xl font-bold text-charcoal">Thank you!</h3>
        <p className="mt-2 text-charcoal/70">
          Your enquiry has been prepared. Our team will get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 text-sm font-semibold text-petrol underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" name="name" required />
      <Field label="Email address" name="email" type="email" required />
      <Field label="Phone number" name="phone" type="tel" />
      <Field label="Company / organisation" name="company" />

      <label className="sm:col-span-2 flex flex-col gap-1.5 text-sm font-semibold text-charcoal">
        Area of interest
        <select
          name="interest"
          defaultValue=""
          className="rounded-lg border border-black/15 bg-white px-3 py-2.5 font-normal text-charcoal outline-none focus:border-petrol focus:ring-2 focus:ring-petrol/20"
        >
          <option value="" disabled>
            Select a division…
          </option>
          <option>Construction &amp; Renovation</option>
          <option>Electrical Services</option>
          <option>Machining &amp; Fabrication</option>
          <option>Protective Clothing (PPE)</option>
          <option>Abrasive Pumping</option>
          <option>Lifting Gear &amp; Mechanical Tools</option>
          <option>Office Equipment</option>
          <option>Industrial Hardware</option>
          <option>General enquiry</option>
        </select>
      </label>

      <label className="sm:col-span-2 flex flex-col gap-1.5 text-sm font-semibold text-charcoal">
        Your message
        <textarea
          name="message"
          rows={5}
          required
          className="rounded-lg border border-black/15 bg-white px-3 py-2.5 font-normal text-charcoal outline-none focus:border-petrol focus:ring-2 focus:ring-petrol/20"
          placeholder="Tell us what you need and we'll respond within seven (7) working days."
        />
      </label>

      {status === "error" && (
        <p className="sm:col-span-2 text-sm font-medium text-red-600">
          Something went wrong. Please try again or email us directly at {site.contact.email}.
        </p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="w-full rounded-lg bg-petrol px-6 py-3 font-bold uppercase tracking-wide text-white transition-colors hover:bg-petrol-dark disabled:opacity-60 sm:w-auto"
        >
          {status === "submitting" ? "Sending…" : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-charcoal">
      {label}
      {required && <span className="sr-only">(required)</span>}
      <input
        type={type}
        name={name}
        required={required}
        className="rounded-lg border border-black/15 bg-white px-3 py-2.5 font-normal text-charcoal outline-none focus:border-petrol focus:ring-2 focus:ring-petrol/20"
      />
    </label>
  );
}
