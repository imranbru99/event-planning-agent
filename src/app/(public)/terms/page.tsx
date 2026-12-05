import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="prose mx-auto w-[min(760px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Terms</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">How to use the desk.</h1>
      <p>
        Hostwork is a planning record. Quote amounts are notes between a planner and a vendor. Booking a quote inside Hostwork does not pay the vendor and does not sign their contract.
      </p>
      <h2>Accounts</h2>
      <p>
        Keep your password to yourself. An administrator may remove an account that no longer belongs to the studio, except the last administrator. Staff cannot delete users and cannot edit roles.
      </p>
      <h2>Budgets</h2>
      <p>
        The budget watch compares booked quotes with the event budget. It is a warning, not a lock. You can still record a quote that runs past the remainder, and the coordinator will say so when the watch is on.
      </p>
      <h2>Contact</h2>
      <p>
        Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>, <a href="https://github.com/imranbru99">github.com/imranbru99</a>.
      </p>
    </article>
  );
}
