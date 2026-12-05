import { requireUser } from "@/lib/session";
import { THEMES, TIMEZONES } from "@/lib/constants";
import { titleCase } from "@/lib/format";
import { changePassword, updateProfile } from "@/server/account-actions";
import { Flash, PageIntro } from "@/components/ui";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  return (
    <div>
      <PageIntro kicker="Account" title="Your profile" lede={`${user.email} · ${user.role.name}`} />
      <Flash notice={query.notice} error={query.error} />
      <div className="grid gap-6 lg:grid-cols-2">
        <form action={updateProfile} className="paper grid gap-4">
          <h2 className="font-serif text-3xl">Details</h2>
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={user.name} required />
          </label>
          <label className="field">
            <span>Title</span>
            <input name="title" defaultValue={user.title} />
          </label>
          <label className="field">
            <span>Time zone</span>
            <select name="timezone" defaultValue={user.timezone}>
              {TIMEZONES.map((zone) => (
                <option key={zone} value={zone}>{zone}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Theme</span>
            <select name="theme" defaultValue={user.theme}>
              {THEMES.map((theme) => (
                <option key={theme} value={theme}>{titleCase(theme)}</option>
              ))}
            </select>
          </label>
          <button className="btn w-fit" type="submit">Save profile</button>
        </form>
        <form action={changePassword} className="paper grid gap-4">
          <h2 className="font-serif text-3xl">Password</h2>
          <label className="field">
            <span>Current password</span>
            <input name="current" type="password" autoComplete="current-password" required />
          </label>
          <label className="field">
            <span>New password</span>
            <input name="password" type="password" autoComplete="new-password" required />
          </label>
          <label className="field">
            <span>Confirm</span>
            <input name="confirm" type="password" autoComplete="new-password" required />
          </label>
          <button className="btn w-fit" type="submit">Update password</button>
        </form>
      </div>
    </div>
  );
}
