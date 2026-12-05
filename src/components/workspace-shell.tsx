import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { setTheme } from "@/server/account-actions";
import { hasPerm, type SessionUser } from "@/lib/access";

type LinkItem = { href: string; label: string; exact?: boolean };

const DESK: { label: string; links: LinkItem[] }[] = [
  {
    label: "Evening",
    links: [
      { href: "/desk", label: "Desk", exact: true },
      { href: "/desk/events", label: "Events" },
      { href: "/desk/vendors", label: "Vendors" },
      { href: "/desk/quotes", label: "Quotes" },
      { href: "/desk/tasks", label: "Tasks" },
      { href: "/desk/budget", label: "Budget" },
    ],
  },
  {
    label: "You",
    links: [
      { href: "/desk/notifications", label: "Notices" },
      { href: "/desk/profile", label: "Profile" },
    ],
  },
];

const OFFICE: { label: string; links: LinkItem[] }[] = [
  {
    label: "Studio",
    links: [
      { href: "/admin", label: "Overview", exact: true },
      { href: "/admin/events", label: "Events" },
      { href: "/admin/vendors", label: "Vendors" },
      { href: "/admin/quotes", label: "Quotes" },
      { href: "/admin/tasks", label: "Tasks" },
    ],
  },
  {
    label: "Access",
    links: [
      { href: "/admin/users", label: "People" },
      { href: "/admin/roles", label: "Roles" },
      { href: "/admin/permissions", label: "Permissions" },
      { href: "/admin/audit", label: "Audit" },
    ],
  },
  {
    label: "House",
    links: [
      { href: "/admin/jobs", label: "Jobs" },
      { href: "/admin/settings", label: "Settings" },
      { href: "/admin/blog", label: "Journal" },
      { href: "/admin/notifications", label: "Notices" },
      { href: "/admin/contacts", label: "Inbox" },
      { href: "/admin/testimonials", label: "Praise" },
      { href: "/admin/pricing", label: "Plans" },
      { href: "/admin/media", label: "Library" },
    ],
  },
];

function current(pathname: string, link: LinkItem) {
  if (link.exact) return pathname === link.href;
  return pathname === link.href || pathname.startsWith(`${link.href}/`);
}

export function WorkspaceShell({
  user,
  area,
  pathname,
  unread,
  children,
}: {
  user: SessionUser;
  area: "desk" | "admin";
  pathname: string;
  unread: number;
  children: React.ReactNode;
}) {
  const groups = area === "desk" ? DESK : OFFICE;
  return (
    <div className="app-frame">
      <input id="desk-nav" className="nav-check" type="checkbox" />
      <div className="scrim" />
      <div className="shell grid min-h-screen lg:grid-cols-[16.5rem_1fr]">
        <aside className="rail flex flex-col gap-6 px-4 py-5">
          <div className="flex items-center justify-between gap-3">
            <Link href={area === "desk" ? "/desk" : "/admin"} className="flex items-center gap-2">
              <span className="seal" aria-hidden="true">H</span>
              <span>
                <strong className="block font-serif text-2xl leading-none">Hostwork</strong>
                <small className="text-[0.68rem] uppercase tracking-[0.18em] text-blush/70">
                  {area === "desk" ? "Desk" : "Back office"}
                </small>
              </span>
            </Link>
            <label htmlFor="desk-nav" className="btn small ghost !border-blush/30 !text-blush lg:hidden">
              Close
            </label>
          </div>
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 text-[0.68rem] uppercase tracking-[0.18em] text-blush/60">{group.label}</p>
              <ul className="grid gap-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={current(pathname, link) ? "page" : undefined}
                      className="flex items-center justify-between rounded-full px-3 py-1.5 text-sm"
                    >
                      <span>{link.label}</span>
                      {link.href === "/desk/notifications" && unread > 0 ? <span>{unread}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="mt-auto grid gap-2 text-sm">
            {area === "desk" && hasPerm(user, "admin.access") ? <Link href="/admin">Back office</Link> : null}
            {area === "admin" ? <Link href="/desk">Return to the desk</Link> : null}
            <Link href="/">Public site</Link>
            <p className="text-blush/70">{user.name}</p>
            <form action={logout}>
              <button className="btn small ghost !border-blush/30 !text-blush" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </aside>
        <div className="canvas min-w-0">
          <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
            <label htmlFor="desk-nav" className="btn small ghost lg:hidden">
              Menu
            </label>
            <p className="text-sm text-muted">{user.role.name}</p>
            <div className="ml-auto flex gap-2">
              <form action={setTheme}>
                <input type="hidden" name="returnTo" value={pathname || "/desk"} />
                <input type="hidden" name="theme" value="blush" />
                <button className="btn small ghost" type="submit">Blush</button>
              </form>
              <form action={setTheme}>
                <input type="hidden" name="returnTo" value={pathname || "/desk"} />
                <input type="hidden" name="theme" value="cellar" />
                <button className="btn small ghost" type="submit">Cellar</button>
              </form>
            </div>
          </div>
          <div id="main" className="px-4 pb-16 lg:px-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
