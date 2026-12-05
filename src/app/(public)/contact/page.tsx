import type { Metadata } from "next";
import { sendContact } from "@/server/content-actions";
import { CONTACT_TOPICS } from "@/lib/constants";
import { titleCase } from "@/lib/format";
import { Flash } from "@/components/ui";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  return (
    <article className="mx-auto grid w-[min(1000px,calc(100%-1.5rem))] gap-8 py-14 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-wine">Write</p>
        <h1 className="mt-2 font-serif text-6xl leading-none">A note to the studio.</h1>
        <p className="mt-4 text-muted">
          Ask about a house account, a vendor question, or the budget watch. Imran Ahmed reads the mail at{" "}
          <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. The project lives at{" "}
          <a href="https://github.com/imranbru99">github.com/imranbru99</a>.
        </p>
      </div>
      <div className="grid gap-4">
        <Flash notice={query.notice} error={query.error} />
        <form action={sendContact} className="paper grid gap-4">
          <label className="field">
            <span>Name</span>
            <input name="name" required maxLength={80} />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" required />
          </label>
          <label className="field">
            <span>Studio or company</span>
            <input name="company" maxLength={80} />
          </label>
          <label className="field">
            <span>Topic</span>
            <select name="topic" defaultValue="booking">
              {CONTACT_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {titleCase(topic)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Message</span>
            <textarea name="message" required minLength={12} />
          </label>
          <button className="btn w-fit" type="submit">Send the note</button>
        </form>
      </div>
    </article>
  );
}
