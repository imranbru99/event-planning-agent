import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canDeleteUsers, canEditRoles } from "@/lib/access";
import { dateTime } from "@/lib/format";
import { Flash, PageIntro } from "@/components/ui";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireUser();
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Access"
        title="People"
        lede={canEditRoles(actor) ? "Administrators can assign roles and delete accounts." : "Staff can update names and titles. Roles and deletion stay with an administrator."}
        actions={canEditRoles(actor) ? <Link className="btn" href="/admin/users/new">New account</Link> : <Link className="btn" href="/admin/users/new">New planner</Link>}
      />
      <Flash notice={query.notice} error={query.error} />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              {canDeleteUsers(actor) ? <th></th> : null}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link><div className="text-sm text-muted">{user.title}</div></td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{dateTime(user.createdAt, actor.timezone)}</td>
                {canDeleteUsers(actor) ? <td><Link href={`/admin/users/${user.id}`}>Manage</Link></td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
