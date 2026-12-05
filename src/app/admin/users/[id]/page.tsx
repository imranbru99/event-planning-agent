import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canDeleteUsers, canEditRoles } from "@/lib/access";
import { saveUser, deleteUser } from "@/server/people-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const actor = await requireUser();
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true, events: { select: { id: true, name: true } } } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const editor = canEditRoles(actor);
  return (
    <div>
      <Crumbs items={[{ href: "/admin/users", label: "People" }, { label: user.name }]} />
      <PageIntro kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash notice={query.notice} error={query.error} />
      <form action={saveUser} className="paper grid max-w-xl gap-4">
        <input type="hidden" name="id" value={user.id} />
        <label className="field"><span>Name</span><input name="name" defaultValue={user.name} required /></label>
        <label className="field"><span>Email</span><input name="email" type="email" defaultValue={user.email} required /></label>
        <label className="field"><span>Title</span><input name="title" defaultValue={user.title} /></label>
        {editor ? (
          <label className="field">
            <span>Role</span>
            <select name="roleId" defaultValue={user.roleId}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
        ) : (
          <p>Role: {user.role.name}. Staff cannot edit roles.</p>
        )}
        <label className="field"><span>New password</span><input name="password" type="password" placeholder="Leave blank to keep the current password" /></label>
        <button className="btn w-fit" type="submit">Save account</button>
      </form>
      {user.events.length ? (
        <div className="mt-4">
          <h2 className="font-serif text-3xl">Events</h2>
          <ul className="mt-2">{user.events.map((event) => <li key={event.id}>{event.name}</li>)}</ul>
        </div>
      ) : null}
      {canDeleteUsers(actor) ? (
        <div className="mt-6">
          <ConfirmSubmit action={deleteUser} message="Delete this account?" label="Delete account" hidden={{ id: user.id }} />
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Staff cannot delete users.</p>
      )}
    </div>
  );
}
