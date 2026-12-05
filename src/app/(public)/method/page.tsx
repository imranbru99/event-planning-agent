import type { Metadata } from "next";
import Link from "next/link";
import { budgetSnapshot } from "@/lib/budget";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Method" };

export default function MethodPage() {
  const snap = budgetSnapshot(800000, [
    { amountCents: 520000, status: "booked" },
    { amountCents: 410000, status: "booked" },
    { amountCents: 180000, status: "requested" },
  ]);
  return (
    <article className="prose mx-auto w-[min(760px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Method</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">Booked cents against the budget.</h1>
      <p>
        Hostwork adds the quotes whose status is booked. Requested quotes stay on the page and can raise a warning when they are larger than the remainder. Declined quotes leave the sum.
      </p>
      <h2>A worked evening</h2>
      <p>
        A rehearsal dinner with a budget of {money(800000)} books a hall at {money(520000)} and a caterer at {money(410000)}. The booked total is {money(snap.bookedCents)}. The event is {money(snap.bookedCents - snap.budgetCents)} past the budget. A string quartet still marked requested does not change that booked total, and it is also larger than what is left.
      </p>
      <h2>The job</h2>
      <p>
        Staff enqueue a job named BUDGET_CHECK. The handler reads the budgetWatchEnabled setting. When the flag is on, it sums booked quotes for every event and writes a notice to the planner of each event that is over. When the flag is off, the job finishes without comparing numbers. The desk still shows the live sum either way.
      </p>
      <p>
        <Link className="btn" href="/stories">See both seeded evenings</Link>
      </p>
    </article>
  );
}
