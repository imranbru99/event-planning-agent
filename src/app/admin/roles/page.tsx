import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canEditRoles } from "@/lib/access";
import { saveRole } from "@/server/people-actions";
import { Flash, PageIntro } from "@/components/ui";

export default async function RolesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireUser();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  const editor = canEditRoles(actor);
  return (
    <div>
      <PageIntro
        kicker="Access"
        title="Roles"
        lede={editor ? "Edit permissions on a role. Staff can never receive user deletion or role editing." : "You can read roles. Staff cannot edit them."}
      />
      <Flash notice={query.notice} error={query.error} />
      {editor ? (
        <form action={saveRole} className="paper mb-6 grid gap-3">
          <h2 className="font-serif text-3xl">New role</h2>
          <label className="field"><span>Name</span><input name="name" required /></label>
          <label className="field"><span>Description</span><textarea name="description" required placeholder="What this role is allowed to do in the studio." /></label>
          <button className="btn w-fit" type="submit">Create role</button>
        </form>
      ) : null}
      <div className="grid gap-3">
        {roles.map((role) => (
          <Link key={role.id} href={`/admin/roles/${role.id}`} className="paper no-underline">
            <h2 className="font-serif text-3xl">{role.name}</h2>
            <p className="text-muted">{role.description}</p>
            <p className="mt-2 text-sm">{role._count.users} people · {role._count.permissions} permissions</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
