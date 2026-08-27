import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-charcoal-dark py-32 text-center text-white">
      <div className="container-lm">
        <p className="font-display text-6xl font-extrabold text-gold">404</p>
        <h1 className="mt-4 font-display text-3xl font-bold uppercase">
          Page not found
        </h1>
        <p className="mt-3 text-white/70">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded bg-gold px-6 py-3 font-bold uppercase tracking-wide text-charcoal-dark"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
