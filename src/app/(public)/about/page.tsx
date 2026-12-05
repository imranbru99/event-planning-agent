import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article className="prose mx-auto w-[min(760px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">The studio</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">Built for the person holding the guest list.</h1>
      <p className="mt-4 text-lg">
        Hostwork started from a simple rehearsal-dinner problem. The hall was booked, the caterer was booked, and the music quote arrived after the remainder was already gone. The planner needed the warning in the same place as the quotes.
      </p>
      <h2>What we keep</h2>
      <p>
        An event has a date and a budget in cents. Vendors belong to catering, venue, or music. A quote is requested, booked, or declined. Tasks carry the work that has to happen before the doors open. Nothing in the desk charges a guest or a vendor.
      </p>
      <h2>Who can touch what</h2>
      <p>
        A planner sees their own events. Staff can work across the studio, read the audit log, and run the budget check. Staff cannot edit roles and cannot delete users. An administrator holds those two keys.
      </p>
      <h2>The maker</h2>
      <p>
        Hostwork is made by Imran Ahmed. Write to <a href="mailto:me@imrandev.bd">me@imrandev.bd</a> or visit <a href="https://github.com/imranbru99">github.com/imranbru99</a>.
      </p>
    </article>
  );
}
