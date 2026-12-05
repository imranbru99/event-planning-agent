import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Services" };

const SERVICES = [
  {
    name: "Catering",
    body: "Record the kitchen, the headcount, and the per-table service as one quote. Book it when the menu is agreed. The cents join the booked sum that hour.",
  },
  {
    name: "Venue",
    body: "Hold the hall or the lawn as its own vendor. A deposit quote and a rental quote can both be booked, and both count. Decline the one you will not use.",
  },
  {
    name: "Music",
    body: "A trio, a quartet, or a DJ lives in the music category. Leave the quote requested while you compare it with the remainder. The coordinator speaks if the fee no longer fits.",
  },
];

export default function ServicesPage() {
  return (
    <article className="mx-auto w-[min(900px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Vendors</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">Three kinds of help for one evening.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        The directory is limited to the people who feed, house, and score the event. Each one can carry many quotes across many evenings.
      </p>
      <div className="mt-8 grid gap-4">
        {SERVICES.map((service, index) => (
          <section key={service.name} className="paper grid gap-2 md:grid-cols-[6rem_1fr]">
            <p className="font-serif text-5xl text-wine">0{index + 1}</p>
            <div>
              <h2 className="font-serif text-4xl">{service.name}</h2>
              <p className="text-muted">{service.body}</p>
            </div>
          </section>
        ))}
      </div>
      <p className="mt-8">
        <Link className="btn" href="/register">Start with your own vendors</Link>
      </p>
    </article>
  );
}
