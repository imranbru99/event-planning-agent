import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { dateTime } from "@/lib/format";
import { deleteNotification, sendNotification } from "@/server/system-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Flash, PageIntro } from "@/components/ui";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireUser();
  const [notes, users] = await Promise.all([
    prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.user.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageIntro kicker="Notices" title="Send a note" lede="Budget checks also write notices on their own." />
      <Flash notice={query.notice} error={query.error} />
      <form action={sendNotification} className="paper mb-6 grid gap-4">
        <label className="field">
          <span>Person</span>
          <select name="userId" defaultValue={users[0]?.id}>
            {users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
          </select>
        </label>
        <label className="field"><span>Title</span><input name="title" required /></label>
        <label className="field"><span>Message</span><textarea name="body" required /></label>
        <label className="field"><span>Link</span><input name="href" placeholder="/desk/budget" /></label>
        <button className="btn w-fit" type="submit">Send</button>
      </form>
      <div className="grid gap-3">
        {notes.map((note) => (
          <article key={note.id} className="paper">
            <p className="text-sm text-muted">{dateTime(note.createdAt, actor.timezone)} · {note.user.name} · {note.read ? "read" : "unread"}</p>
            <h2 className="font-serif text-3xl">{note.title}</h2>
            <p>{note.body}</p>
            <div className="mt-3">
              <ConfirmSubmit action={deleteNotification} message="Remove this notice?" label="Remove" hidden={{ id: note.id }} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
