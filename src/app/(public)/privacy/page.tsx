import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="prose mx-auto w-[min(760px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Privacy</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">What the desk stores.</h1>
      <p>
        Hostwork stores the account you create, the events you write, vendor contacts, quote amounts in cents, tasks, and messages you send the studio. Passwords are hashed. The session is a signed cookie.
      </p>
      <h2>Who can see an event</h2>
      <p>
        A planner sees the events they own. Staff and administrators with the right permission can see the studio board. Public pages show the journal, the price list, and the method. They do not list private events.
      </p>
      <h2>Files</h2>
      <p>
        Library uploads stay on the studio machine and are served only to a signed-in reader. Contact messages are visible to staff who can open the inbox.
      </p>
      <h2>Questions</h2>
      <p>
        Write to Imran Ahmed at <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>.
      </p>
    </article>
  );
}
