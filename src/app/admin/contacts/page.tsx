import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { CONTACT_STATUSES } from "@/lib/constants";
import { dateTime, titleCase } from "@/lib/format";
import { deleteContact, updateContact } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Flash, PageIntro, StatusPill } from "@/components/ui";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireUser();
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, include: { assignee: true } });
  return (
    <div>
      <PageIntro kicker="Inbox" title="Studio notes" lede="Messages from the public contact form." />
      <Flash notice={query.notice} error={query.error} />
      <div className="grid gap-4">
        {messages.map((message) => (
          <article key={message.id} className="paper">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-3xl">{message.name}</h2>
              <StatusPill value={message.status} />
            </div>
            <p className="text-sm text-muted">{message.email} · {message.company || "Independent"} · {titleCase(message.topic)} · {dateTime(message.createdAt, actor.timezone)}</p>
            <p className="mt-3">{message.message}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <form action={updateContact} className="flex gap-2">
                <input type="hidden" name="id" value={message.id} />
                <select name="status" defaultValue={message.status}>
                  {CONTACT_STATUSES.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
                </select>
                <button className="btn small" type="submit">Update</button>
              </form>
              <ConfirmSubmit action={deleteContact} message="Remove this message?" label="Remove" hidden={{ id: message.id }} />
            </div>
          </article>
        ))}
        {messages.length === 0 ? <p>The inbox is empty.</p> : null}
      </div>
    </div>
  );
}
