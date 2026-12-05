import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canEditRoles } from "@/lib/access";
import { STAFF_DENIED, SYSTEM_ROLE_KEYS } from "@/lib/constants";
import { deleteRole, saveRole } from "@/server/people-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const actor = await requireUser();
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({
      where: { id },
      include: { permissions: true, users: { select: { id: true, name: true, email: true } } },
    }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  const editor = canEditRoles(actor);
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <div>
      <Crumbs items={[{ href: "/admin/roles", label: "Roles" }, { label: role.name }]} />
      <PageIntro kicker={role.key} title={role.name} lede={editor ? role.description : "Read only. Staff cannot edit roles."} />
      <Flash notice={query.notice} error={query.error} />
      {editor ? (
        <form action={saveRole} className="paper grid gap-4">
          <input type="hidden" name="id" value={role.id} />
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={role.name} readOnly={SYSTEM_ROLE_KEYS.includes(role.key)} />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea name="description" defaultValue={role.description} />
          </label>
          <fieldset className="grid gap-2">
            <legend className="text-xs uppercase tracking-[0.14em] text-muted">Permissions</legend>
            {permissions.map((permission) => {
              const locked = role.key === "STAFF" && STAFF_DENIED.includes(permission.key);
              return (
                <label key={permission.id} className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    name="permission"
                    value={permission.key}
                    defaultChecked={selected.has(permission.id)}
                    disabled={locked}
                  />
                  <span>
                    <strong>{permission.key}</strong>
                    <span className="block text-sm text-muted">{permission.description}{locked ? " Staff cannot hold this." : ""}</span>
                  </span>
                </label>
              );
            })}
          </fieldset>
          <button className="btn w-fit" type="submit">Save role</button>
        </form>
      ) : (
        <ul className="paper grid gap-2">
          {permissions.filter((permission) => selected.has(permission.id)).map((permission) => (
            <li key={permission.id}><strong>{permission.key}</strong> — {permission.description}</li>
          ))}
        </ul>
      )}
      <div className="mt-4">
        <h2 className="font-serif text-3xl">People</h2>
        <ul className="mt-2">{role.users.map((user) => <li key={user.id}>{user.name} · {user.email}</li>)}</ul>
      </div>
      {editor && !SYSTEM_ROLE_KEYS.includes(role.key) ? (
        <div className="mt-4">
          <ConfirmSubmit action={deleteRole} message="Delete this role?" label="Delete role" hidden={{ id: role.id }} />
        </div>
      ) : null}
    </div>
  );
}
