import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { dateTime } from "@/lib/format";
import { markAllNotificationsRead, markNotificationRead } from "@/server/system-actions";
import { Flash, PageIntro } from "@/components/ui";

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div>
      <PageIntro
        kicker="Notices"
        title="From the coordinator"
        lede="Budget warnings and studio notes land here."
        actions={
          <form action={markAllNotificationsRead}>
            <button className="btn ghost" type="submit">Mark all read</button>
          </form>
        }
      />
      <Flash notice={query.notice} />
      <div className="grid gap-3">
        {notes.map((note) => (
          <article key={note.id} className={`paper ${note.read ? "opacity-70" : ""}`}>
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{dateTime(note.createdAt, user.timezone)}</p>
            <h2 className="font-serif text-3xl">{note.title}</h2>
            <p>{note.body}</p>
            <div className="mt-3 flex gap-2">
              {note.href ? <Link className="btn small" href={note.href}>Open</Link> : null}
              {note.read ? null : (
                <form action={markNotificationRead}>
                  <input type="hidden" name="id" value={note.id} />
                  <input type="hidden" name="returnTo" value="/desk/notifications" />
                  <button className="btn small ghost" type="submit">Mark read</button>
                </form>
              )}
            </div>
          </article>
        ))}
        {notes.length === 0 ? <p>No notices yet. A budget check writes one when an event is over.</p> : null}
      </div>
    </div>
  );
}
