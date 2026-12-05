import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canEditRoles } from "@/lib/access";
import { saveUser } from "@/server/people-actions";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireUser();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const editor = canEditRoles(actor);
  return (
    <div>
      <Crumbs items={[{ href: "/admin/users", label: "People" }, { label: "New" }]} />
      <PageIntro
        kicker="Access"
        title={editor ? "New account" : "New planner"}
        lede={editor ? "Choose the role this person should hold." : "Staff accounts are created as planners. An administrator assigns other roles."}
      />
      <Flash error={query.error} />
      <form action={saveUser} className="paper grid max-w-xl gap-4">
        <label className="field"><span>Name</span><input name="name" required /></label>
        <label className="field"><span>Email</span><input name="email" type="email" required /></label>
        <label className="field"><span>Title</span><input name="title" /></label>
        {editor ? (
          <label className="field">
            <span>Role</span>
            <select name="roleId" defaultValue={roles.find((role) => role.key === "USER")?.id}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="field"><span>Password</span><input name="password" type="password" required /></label>
        <button className="btn w-fit" type="submit">Create account</button>
      </form>
    </div>
  );
}
