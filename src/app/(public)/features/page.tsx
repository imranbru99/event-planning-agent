import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Features" };

const GROUPS = [
  {
    title: "The event",
    points: [
      "Name, date, city, guest count, and a short brief",
      "A budget stored as whole cents",
      "Statuses from planning through wrapped",
    ],
  },
  {
    title: "Vendors and quotes",
    points: [
      "Catering, venue, and music in one directory",
      "Each quote is requested, booked, or declined",
      "Booked amounts are summed against the event budget",
    ],
  },
  {
    title: "The coordinator",
    points: [
      "A warning when a new quote no longer fits the remainder",
      "A BUDGET_CHECK job that walks every event",
      "A budgetWatchEnabled flag that can quiet the warnings",
    ],
  },
  {
    title: "The house",
    points: [
      "Roles for administrator, staff, and planner",
      "Staff can run the desk and cannot delete users or edit roles",
      "Audit log, notifications, journal, and CSV export",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <article className="mx-auto w-[min(900px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">What the desk holds</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">One evening, fully written down.</h1>
      <p className="mt-4 text-lg text-muted">
        Hostwork is built for the planner who is choosing a caterer, holding a hall, and still waiting on the quartet. The budget is a number of cents, and the coordinator compares it with the quotes you have actually booked.
      </p>
      <div className="mt-8 grid gap-4">
        {GROUPS.map((group) => (
          <section key={group.title} className="paper">
            <h2 className="font-serif text-3xl">{group.title}</h2>
            <ul className="mt-3 grid gap-2">
              {group.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-8">
        <Link className="btn" href="/method">Read the method</Link>
      </p>
    </article>
  );
}
